import SwiftUI
import Capacitor
import FamilyControls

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
        CAPPluginMethod(name: "clear", returnType: CAPPluginReturnPromise)
    ]
    private let selectionKey = "winnow.privateSelection"

    @MainActor private func selection() -> FamilyActivitySelection {
        guard let bytes = UserDefaults.standard.data(forKey: selectionKey),
              let saved = try? JSONDecoder().decode(FamilyActivitySelection.self, from: bytes)
        else { return FamilyActivitySelection() }
        return saved
    }
    @objc func status(_ call: CAPPluginCall) {
        Task { @MainActor in
            let allowed = AuthorizationCenter.shared.authorizationStatus == .approved
            if !allowed { UserDefaults.standard.removeObject(forKey: self.selectionKey) }
            call.resolve(["allowed": allowed, "count": self.selection().applicationTokens.count])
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
                .navigationTitle("Choose individual apps")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Cancel") { finish(nil) }
                    }
                    ToolbarItem(placement: .confirmationAction) {
                        Button("Save") { finish(chosen) }
                            .disabled(chosen.applicationTokens.isEmpty || !chosen.categoryTokens.isEmpty || !chosen.webDomainTokens.isEmpty)
                    }
                }
        }
    }
}
