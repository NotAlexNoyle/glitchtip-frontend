Install the [swift-sentry](https://github.com/swift-sentry/swift-sentry) package. Version 2 needs Swift 6.2 or later, and macOS 14 or later on a Mac.

Add it to your `Package.swift`:

```swift
dependencies: [
    .package(url: "https://github.com/swift-sentry/swift-sentry.git", from: "2.0.0"),
    .package(url: "https://github.com/apple/swift-log.git", from: "1.11.0"),
],
targets: [
    .executableTarget(
        name: "MyApp",
        dependencies: [
            .product(name: "SwiftSentry", package: "swift-sentry"),
            .product(name: "Logging", package: "swift-log"),
        ]
    )
]
```

Initialize the SDK:

```swift
import Foundation
import Logging
import SwiftSentry

let dsn = ProcessInfo.processInfo.environment["SENTRY_DSN"] ?? "YOUR_DSN"
let sentry = try Sentry(dsn: dsn)
let sentryTask = Task { await sentry.processEvents() }

LoggingSystem.bootstrap { label in
    MultiplexLogHandler([
        SentryLogHandler(label: label, sentry: sentry, level: .error),
        StreamLogHandler.standardOutput(label: label),
    ])
}
```

Capture errors:

```swift
let logger = Logger(label: "com.example.MyApp")

do {
    try riskyOperation()
} catch {
    logger.error("\(error)")
}
```

Shut down cleanly:

```swift
sentry.finish()
await sentryTask.value
```

## Tips

- For iOS/macOS apps, consider using the [Cocoa SDK](/sdkdocs/cocoa/) instead — it provides richer context including crash reporting.
- This SDK is best suited for server-side Swift applications.
- Set the DSN via the `SENTRY_DSN` environment variable to avoid hardcoding it.
