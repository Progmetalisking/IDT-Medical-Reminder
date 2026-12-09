/**
 * MedMate Service Worker (Web Push)
 *
 * Handles incoming Push API events when the website is closed
 * and focuses/opens MedMate when a notification is clicked.
 */

self.addEventListener("push", (event) => {
  let payload = {
    title: "MedMate Reminder",
    body: "Time to take your scheduled medicine.",
  };

  if (event.data) {
    try {
      payload = { ...payload, ...event.data.json() };
    } catch {
      payload.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      tag: payload.tag || "medmate-reminder",
      renotify: false,
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow("./");
    })
  );
});
