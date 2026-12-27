import SwiftUI
import Capacitor
import FamilyControls
import DeviceActivity
import UserNotifications

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        WinnowBridge()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

final class WinnowBridge: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(WinnowAccessPlugin())
    }
}

@objc(WinnowAccessPlugin)
public class WinnowAccessPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "WinnowAccessPlugin"
    public let jsName = "WinnowAccess"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "authorize", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "enable", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "disable", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clear", returnType: CAPPluginReturnPromise)
    ]
    private let selectionKey = "winnow.privateSelection"

    @MainActor private func selection() -> FamilyActivitySelection {
        guard let bytes = UserDefaults.standard.data(forKey: selectionKey),
              let saved = try? JSONDecoder().decode(FamilyActivitySelection.self, from: bytes)
        else { return FamilyActivitySelection() }
        return saved
    }
    private let ruleKey = "winnow.reminderRules"
    private func savedRules() -> [String:Int] {
        UserDefaults.standard.dictionary(forKey: ruleKey) as? [String:Int] ?? [:]
    }

    @objc func enable(_ call: CAPPluginCall) {
        Task { @MainActor in
            let settings = await UNUserNotificationCenter.current().notificationSettings()
            guard AuthorizationCenter.shared.authorizationStatus == .approved,
                  [.authorized, .provisional].contains(settings.authorizationStatus),
                  let minutes = call.getInt("minutes"), (1...1440).contains(minutes),
                  let label = call.getString("app"), !label.isEmpty, label.count <= 32,
                  self.selection().applicationTokens.count == 1 else {
                call.reject("Choose one app and allow Screen Time and notifications.")
                return
            }
            let schedule = DeviceActivitySchedule(
                intervalStart: DateComponents(hour: 0, minute: 0),
                intervalEnd: DateComponents(hour: 23, minute: 59, second: 59),
                repeats: true)
            let event = DeviceActivityEvent(applications: self.selection().applicationTokens,
                                            threshold: DateComponents(minute: minutes))
            do {
                try DeviceActivityCenter().startMonitoring(DeviceActivityName("winnow." + label),
                    during: schedule, events: [DeviceActivityEvent.Name("limit"):event])
                var rules = self.savedRules()
                rules[label] = minutes
                UserDefaults.standard.set(rules, forKey: self.ruleKey)
                UserDefaults.standard.removeObject(forKey: self.selectionKey)
                call.resolve()
            } catch {
                call.reject("Could not start monitoring. Check Screen Time access or remove another rule.")
            }
        }
    }

    @objc func disable(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard let label = call.getString("app") else {
                call.reject("Missing reminder name.")
                return
            }
            let name = "winnow." + label
            DeviceActivityCenter().stopMonitoring([DeviceActivityName(name)])
            UNUserNotificationCenter.current().removeDeliveredNotifications(withIdentifiers: [name])
            var rules = self.savedRules()
            rules.removeValue(forKey: label)
            UserDefaults.standard.set(rules, forKey: self.ruleKey)
            call.resolve()
        }
    }

    @objc func status(_ call: CAPPluginCall) {
        Task { @MainActor in
            let allowed = AuthorizationCenter.shared.authorizationStatus == .approved
            if !allowed {
                UserDefaults.standard.removeObject(forKey: self.selectionKey)
                DeviceActivityCenter().stopMonitoring()
                UserDefaults.standard.removeObject(forKey: self.ruleKey)
            }
            let active = Set(DeviceActivityCenter().activities.map { $0.rawValue })
            let rules = self.savedRules().filter { active.contains("winnow." + $0.key) }
            call.resolve(["allowed": allowed, "count": self.selection().applicationTokens.count, "rules":rules])
        }
    }
    @objc func clear(_ call: CAPPluginCall) {
        UserDefaults.standard.removeObject(forKey: selectionKey)
        call.resolve()
    }
    @objc func authorize(_ call: CAPPluginCall) {
        Task { @MainActor in
            do {
                try await AuthorizationCenter.shared.requestAuthorization(for: .individual)
                guard let screen = self.bridge?.viewController, screen.presentedViewController == nil else {
                    call.reject("Unable to present the Screen Time picker.")
                    return
                }
                let picker = WinnowPicker(chosen: self.selection()) { value in
                    screen.dismiss(animated: true)
                    guard let value else { call.resolve(); return }
                    guard let bytes = try? JSONEncoder().encode(value) else {
                        call.reject("Could not save the selection.")
                        return
                    }
                    UserDefaults.standard.set(bytes, forKey: self.selectionKey)
                    call.resolve()
                }
                let controller = UIHostingController(rootView: picker)
                controller.isModalInPresentation = true
                screen.present(controller, animated: true)
            } catch {
                call.reject("Screen Time access unavailable. Check permission and signing.")
            }
        }
    }
}

private struct WinnowPicker: View {
    @State var chosen: FamilyActivitySelection
    let finish: (FamilyActivitySelection?) -> Void
    var body: some View {
        NavigationStack {
            FamilyActivityPicker(selection: $chosen)
                .navigationTitle("Choose one app")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Cancel") { finish(nil) }
                    }
                    ToolbarItem(placement: .confirmationAction) {
                        Button("Save") { finish(chosen) }
                            .disabled(chosen.applicationTokens.count != 1 || !chosen.categoryTokens.isEmpty || !chosen.webDomainTokens.isEmpty)
                    }
                }
        }
    }
}
