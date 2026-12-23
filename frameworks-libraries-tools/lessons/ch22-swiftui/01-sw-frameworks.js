window.LESSONS.push({
  id: 'sw-frameworks',
  title: 'The frameworks behind an Apple app',
  summary: 'SwiftUI is one of three ways to build screens for Apple devices. This lesson maps the frameworks a real Swift app uses: SwiftUI, UIKit and AppKit for screens, then the ones for data, camera, maps, widgets, AI and payments, which older names you will still meet, and how to choose.',
  sections: [
    { heading: 'The problem', html: fm`
You decide to build an iPhone app in Swift and start reading. Within an hour you have met SwiftUI, UIKit, Combine, SwiftData, Core Data, WidgetKit, StoreKit and MapKit. Which of them do you need? Which replace each other? And is SwiftUI not "the" framework?

Swift is the **language**. A **framework** is ready-made code you call from it. This lesson gives you the map, so that every name in the rest of the chapter has a place.` },
    { heading: 'How it works', html: fm`
A Swift app is built from three kinds of parts:

1. **One framework for the screens.** You choose this first.
2. **Feature frameworks** from Apple: one per job, such as maps or payments. You add one when you need that job done.
3. **Packages** made by other people, such as Alamofire for networking. You add these last, and only for a reason.

**The three screen frameworks**

<table><tr><th>Framework</th><th>Runs on</th><th>Style</th><th>Choose it when</th></tr><tr><td>**SwiftUI** (2019)</td><td>iPhone, iPad, Mac, Watch, TV, Vision Pro</td><td>You describe the screen for the current data, and it keeps the screen up to date</td><td>You start something new</td></tr><tr><td>**UIKit** (2008)</td><td>iPhone, iPad, TV, Vision Pro</td><td>You create view objects and change them yourself</td><td>The app already uses it, or SwiftUI lacks a control you need</td></tr><tr><td>**AppKit**</td><td>Mac only</td><td>Like UIKit, but older and made for windows and menus</td><td>You need deep Mac behaviour</td></tr></table>

They are not enemies. One app can show a UIKit screen inside SwiftUI, and a SwiftUI view inside UIKit. Many large apps do both.

**The feature frameworks** do one job each and work with any of the three. Pick a job in the map below to see which framework does it, and which lesson covers it.` },
    { heading: 'Under the hood', html: fm`
**Where do Apple's frameworks live?** In the operating system, on the device. Your app contains only a note saying "I use MapKit". That is why ‹import MapKit› does not make your download bigger, and why a framework's new features need a new iOS version.

**The deployment target** is the oldest iOS version your app agrees to run on. If a feature is newer than that, the compiler makes you ask first:

~~~
if #available(iOS 27, *) {
    NewMenu()
} else {
    OldMenu()
}
~~~

**Packages are different.** Their code is compiled into your app. It makes the download bigger, and you are responsible for updating it.

**How the screen frameworks relate.** SwiftUI is not a new coat of paint on UIKit. You give it a description, and it decides what to draw. On the iPhone it hands some of that work to UIKit, which is why some UIKit names show up in a crash report from a pure SwiftUI app.` },
    { heading: 'Worked example', html: fm`
The bakery wants an app. The wish list, and what each wish needs:

<table><tr><th>Wish</th><th>Framework</th></tr><tr><td>A menu, a basket and an order form</td><td>SwiftUI</td></tr><tr><td>Load the menu from the server</td><td>URLSession, which is part of Foundation</td></tr><tr><td>Remember favourites without internet</td><td>SwiftData</td></tr><tr><td>Show the nearest shop</td><td>MapKit and Core Location</td></tr><tr><td>"Your order is ready"</td><td>UserNotifications</td></tr><tr><td>Order progress on the Lock Screen</td><td>ActivityKit and WidgetKit</td></tr><tr><td>Pay for a monthly bread club inside the app</td><td>StoreKit</td></tr></table>

At the top of a file, that looks like this:

~~~
import SwiftUI
import MapKit

struct ShopMap: View {
    let shop: CLLocationCoordinate2D

    var body: some View {
        Map {
            Marker("Bakery", systemImage: "birthday.cake", coordinate: shop)
        }
        .frame(height: 240)
    }
}
~~~

‹Map› and ‹Marker› come from MapKit, ‹View› and ‹.frame› from SwiftUI. Apple's newer frameworks bring their own SwiftUI views, so they fit together like this.

Nothing on the list needs a package from outside. That is normal for a first app.` },
    { heading: 'In real tools', html: fm`
**Names you will meet in older code**

- **Combine** passes values along over time. New code mostly uses ‹async›/‹await› and ‹@Observable› instead.
- **Core Data** saves objects on the device. SwiftData is its modern partner, and lesson 22.15 shows both.
- **SceneKit** draws 3D scenes. Apple [deprecated it in 2025](https://developer.apple.com/videos/play/wwdc2025/288/): old apps keep working, new ones should use RealityKit.
- **Storyboards** are screens drawn with the mouse in Xcode, for UIKit.

**For games and 3D**, there are SpriteKit (2D), RealityKit (3D and augmented reality) and Metal (direct access to the graphics chip). They are a subject of their own and not part of this chapter.

**Where to look things up.** Apple's documentation lists for every type the first version that has it, for example "iOS 17.0+". Check that line before you plan around a feature.` },
    { heading: 'Common mistakes', html: fm`
- **Thinking you must choose between SwiftUI and UIKit for the whole app.** You choose per screen.
- **Learning UIKit first "because it is the real one".** Start with SwiftUI, and learn enough UIKit to read it.
- **Adding a package for something the system does.** Loading JSON takes a few lines with URLSession.
- **Copying old answers.** An answer with ‹ObservableObject› and ‹NavigationView› still explains the idea, but newer names have replaced both.
- **Setting the deployment target to the newest iOS on day one.** You lock out everyone who has not updated.` },
    { heading: 'Best practices', html: fm`
- Start new apps in SwiftUI, and drop to UIKit for the one control that needs it.
- Look for an Apple framework first, then for a package.
- Before you add a package, check when it was last updated, how many others it brings along, and what you would do if it stopped.
- Decide the deployment target from your users' devices, not from the feature you want to play with.
- Read "Deprecated" in the documentation as "do not start with this", not as "it is broken".` }
  ],
  recap: [
    'Swift is the language; SwiftUI, UIKit and AppKit are three frameworks for screens.',
    'New apps start with SwiftUI. UIKit and SwiftUI can live in one app.',
    'Feature frameworks do one job each and are already on the device.',
    'Packages are compiled into your app, so they cost size and care.',
    'The deployment target decides which features you can use without asking.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'swm-jobs', title: 'Which framework does the job?',
      instructions: '<p>Sort the bakery\'s wishes by the framework that does the main work.</p>',
      buckets: ['SwiftUI', 'SwiftData', 'MapKit', 'WidgetKit', 'StoreKit'],
      items: [
        { text: 'An order form with a name field and a date picker', bucket: 'SwiftUI', why: 'Screens and controls are the job of the screen framework.' },
        { text: 'Favourite breads that are still there after a restart, without internet', bucket: 'SwiftData', why: 'It saves objects on the device.' },
        { text: 'Pins for all six shops', bucket: 'MapKit', why: 'Map and Marker come from MapKit.' },
        { text: '"Bread of the day" on the Home Screen', bucket: 'WidgetKit', why: 'A widget is a small view that the system shows outside your app.' },
        { text: 'A bread club subscription for £4 a month, bought in the app', bucket: 'StoreKit', why: 'It handles purchases and subscriptions in the App Store.' },
        { text: 'Dark mode for the menu', bucket: 'SwiftUI', why: 'Colours and appearance belong to the screens.' }
      ],
      hint: 'Ask what is left if you take the screen away: saving, a map, a purchase?' },
    { kind: 'scenario', type: 'choice', id: 'swm-old-app', title: 'A ten-year-old app',
      instructions: '<p>You join a team. Their app has 80 UIKit screens and works well. The next feature is a new loyalty card screen. What do you suggest?</p>',
      options: [
        { text: 'Build the new screen in SwiftUI and show it from the UIKit app', why: 'UIKit can host a SwiftUI view. The team learns on one screen, and nothing that works is touched.' },
        { text: 'Rewrite all 80 screens in SwiftUI first', why: 'Months of work before the first customer sees anything, with new faults in screens that were fine.' },
        { text: 'Stay with UIKit, because one app can use only one screen framework', why: 'It can use both, even on one screen.' },
        { text: 'Start a second app for the loyalty card', why: 'Customers would have to install and sign in twice.' }
      ],
      answer: 0,
      hint: 'Which choice brings the feature soonest and risks the least?' }
  ],
  quiz: [
    { q: 'What is the relation between Swift and SwiftUI?', options: ['Swift is the language, SwiftUI is a framework you use from it', 'SwiftUI is the newer version of Swift', 'Swift is for Macs and SwiftUI for iPhones'], answer: 0, explain: 'You write Swift code that calls SwiftUI.' },
    { q: 'You start a new iPhone app today. Which screen framework is the usual first choice?', options: ['SwiftUI', 'AppKit', 'SceneKit'], answer: 0, explain: 'AppKit is for the Mac only, and SceneKit is for 3D and deprecated.' },
    { q: 'Why does import MapKit not make your app bigger?', options: ['The framework is part of the operating system', 'Maps are drawn by the server', 'Xcode compresses it'], answer: 0, explain: 'Your app only refers to it.' },
    { q: 'What does the deployment target say?', options: ['The oldest system version the app runs on', 'The phone you test on', 'The country where the app is sold'], answer: 0, explain: 'Newer features then need an availability check.' },
    { q: 'Apple marks a framework as deprecated. What should you do?', options: ['Avoid it for new work and plan a move for old work', 'Remove it today, because it has stopped working', 'Ignore it'], answer: 0, explain: 'Deprecated code usually keeps working for years, but it gets no new features.' }
  ],
  project: { id: 'swm-project', title: 'The framework list for your own app', kind: 'decision',
    instructions: '<p>Think of an app you would like to have. Write down five to eight things it can do. For each one, name the framework that does it, or write "package" or "not sure". Then choose a deployment target.</p>',
    prompts: [{ label: 'What it does, and the framework for each', rows: 7 }, { label: 'Screen framework, and why', rows: 2 }, { label: 'Deployment target, and why', rows: 2 }],
    checklist: ['Each feature has one framework, or an honest "not sure".', 'One screen framework is named, with a reason.', 'A package is listed only where no Apple framework does the job.', 'The deployment target is argued from the users.'],
    model: '<p>A walking diary: draw the route (MapKit), record it (Core Location), save walks (SwiftData), show weekly distance (Swift Charts), add photos (PhotosUI), a widget with this week\'s total (WidgetKit), a reminder on Sundays (UserNotifications). Screens in SwiftUI, because the app is new and small. Deployment target: one version behind the newest, because friends with older phones should be able to use it, and nothing in the list needs the newest version. No packages.</p>',
    hint: 'Use the map in this lesson and look for the job, not for the name.' }
});
