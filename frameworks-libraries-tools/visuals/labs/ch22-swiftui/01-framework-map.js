// 22.1 · infographic: pick a job, see the framework (plain HTML, so the text always fits)
(function () {
  var J = [
    ['Screens', '#d9622b', [['Any new screen', 'SwiftUI', 'Describe the screen; it follows your data. Works on every Apple device.', 'Lessons 22.5 to 22.12', 'now'], ['A screen in an older app', 'UIKit', 'View objects that you create and change yourself. Can be mixed with SwiftUI.', 'Lesson 22.16', 'now'], ['Deep Mac behaviour', 'AppKit', 'Windows, menus and controls of the Mac.', 'Lesson 22.21', 'now']]],
    ['Data', '#17807a', [['Load from a server', 'URLSession', 'Part of Foundation. Fetches data; Codable turns JSON into Swift values.', 'Lesson 22.13', 'now'], ['Save objects on the device', 'SwiftData', 'Marks your classes with @Model and saves them.', 'Lesson 22.15', 'now'], ['The same, in older apps', 'Core Data', 'The long-serving one. SwiftData can share its files.', 'Lesson 22.15', 'old'], ['Sync between devices', 'CloudKit', 'Keeps data in the user\'s iCloud.', 'Lesson 22.15', 'now']]],
    ['The world around', '#3f7ea6', [['Maps and pins', 'MapKit', 'Brings Map and Marker for SwiftUI.', 'Lesson 22.18', 'now'], ['Where am I?', 'Core Location', 'Position of the device. Needs permission.', 'Lesson 22.18', 'now'], ['Take a photo', 'AVFoundation', 'Camera, microphone and video.', 'Lesson 22.18', 'now'], ['Choose a photo', 'PhotosUI', 'The system\'s photo picker. Needs no permission.', 'Lesson 22.18', 'now']]],
    ['Outside your app', '#7a4b78', [['"Your order is ready"', 'UserNotifications', 'Messages from the device or from your server.', 'Lesson 22.18', 'now'], ['On the Home Screen', 'WidgetKit', 'Small views that the system shows for you.', 'Lesson 22.19', 'now'], ['Progress on the Lock Screen', 'ActivityKit', 'Live Activities, for things that are happening now.', 'Lesson 22.19', 'now'], ['"Siri, order my usual"', 'App Intents', 'Offers actions of your app to Siri, Shortcuts and search.', 'Lesson 22.19', 'now']]],
    ['Smart features', '#6f7f3a', [['Write or sort text', 'Foundation Models', 'Apple\'s language model on the device.', 'Lesson 22.20', 'now'], ['Read text in a photo', 'Vision', 'Finds text, codes and faces in pictures.', 'Lesson 22.20', 'now'], ['Run your own model', 'Core ML', 'Runs trained models on the device. Core AI is a newer relative.', 'Lesson 22.20', 'now']]],
    ['Quality and money', '#b07a12', [['Tests', 'Swift Testing', 'Tests for your code. XCTest is still used to tap through screens.', 'Lesson 22.22', 'now'], ['Purchases', 'StoreKit', 'Purchases and subscriptions in the app.', 'Lesson 22.24', 'now']]],
    ['Games and 3D', '#a8495a', [['2D games', 'SpriteKit', 'Figures, movement and collisions.', 'Not in this chapter', 'now'], ['3D and augmented reality', 'RealityKit', 'Apple\'s choice for new 3D work.', 'Not in this chapter', 'now'], ['3D in older apps', 'SceneKit', 'Deprecated in 2025. Use RealityKit for new work.', 'Not in this chapter', 'old']]]
  ];
  VIS.list.push({ lesson: 'sw-frameworks', after: 'How it works', kind: 'widget', name: 'sw-framework-map', title: 'Infographic: which framework for which job?' });
  VIS.widgets['sw-framework-map'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w sw-map'; host.appendChild(w);
    w.innerHTML = '<div class="fl-cmp-t" role="tablist">' + J.map(function (g, i) { return '<button type="button" role="tab" data-k="' + i + '" style="--c:' + g[1] + '">' + g[0] + '</button>'; }).join('') + '</div><div class="sw-map-g"></div>';
    function show(i) {
      w.querySelectorAll('[data-k]').forEach(function (b) { b.setAttribute('aria-selected', String(+b.getAttribute('data-k') === i)); });
      w.querySelector('.sw-map-g').innerHTML = J[i][2].map(function (f) {
        return '<div class="sw-card" style="--c:' + J[i][1] + '"><span class="sw-job">' + f[0] + '</span><b>' + f[1] + '</b><p>' + f[2] + '</p><span class="sw-tag' + (f[4] === 'old' ? ' old' : '') + '">' + (f[4] === 'old' ? 'Older code · ' : '') + f[3] + '</span></div>';
      }).join('');
    }
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) show(+b.getAttribute('data-k')); });
    show(0);
  };
})();
