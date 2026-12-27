import Foundation
import DeviceActivity
import UserNotifications

final class Monitor: DeviceActivityMonitor {
    override func eventDidReachThreshold(_ event: DeviceActivityEvent.Name, activity: DeviceActivityName) {
        super.eventDidReachThreshold(event, activity: activity)
        guard event.rawValue == "limit", activity.rawValue.hasPrefix("winnow."),
              DeviceActivityCenter().activities.contains(activity) else { return }
        let key = "sent." + activity.rawValue
        let day = Calendar.current.startOfDay(for: Date())
        let store = UserDefaults.standard
        if let sent = store.object(forKey: key) as? Date, sent == day { return }
        store.set(day, forKey: key)
        let content = UNMutableNotificationContent()
        content.title = "Time for a pause?"
        content.body = "You reached your daily limit. Open Winnow to see what fits your priority."
        content.sound = .default
        let request = UNNotificationRequest(identifier: activity.rawValue, content: content, trigger: nil)
        UNUserNotificationCenter.current().add(request) { error in
            if error != nil { store.removeObject(forKey: key) }
        }
    }
}
