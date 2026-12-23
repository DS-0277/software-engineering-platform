// Frameworks, Libraries & Tools · Chapter 22 · SwiftUI and Xcode · questions for the final exam
// The lessons themselves are in lessons/ch22-swiftui/

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Which Swift unwrap is safe when the value may be nil?', options: ['if let / guard let / ??', 'value!', 'as!'], answer: 0, explain: '! crashes on nil.' },
  { q: 'In SwiftUI, .padding().background(.orange) colours:', options: ['The padded area too', 'Only the text', 'Nothing'], answer: 0, explain: 'Modifiers wrap in order.' },
  { q: 'A child view that must edit its parent\'s value declares:', options: ['@Binding', '@State', '@Environment'], answer: 0, explain: 'The parent passes $value.' },
  { q: 'What should List rows be identified by?', options: ['A stable, unique id such as the server id', 'The display name', 'The row index after sorting'], answer: 0, explain: 'Identifiable.' },
  { q: 'Which command-line tool builds and tests Xcode projects in CI?', options: ['xcodebuild', 'gradlew', 'npm'], answer: 0, explain: 'fastlane wraps it.' },
  { q: 'A SwiftUI Text sits in .frame(width: 200). What is 200 points wide?', options: ['An invisible box around the text', 'The letters', 'The screen'], answer: 0, explain: 'The text still chooses its own size.' },
  { q: 'if isGift { NoteField() } else { NoteField() }: why does the typed text vanish when isGift changes?', options: ['The two branches are two identities, each with its own state', 'TextField cannot keep text', 'The keyboard closes'], answer: 0, explain: 'Keep one view and change a value.' },
  { q: 'What should a tapped notification change in a SwiftUI app?', options: ['The data of the navigation: tab and path', 'The background colour', 'The Info.plist'], answer: 0, explain: 'The screen follows the path.' },
  { q: 'Which four states does a screen need that loads data?', options: ['Loading, loaded, empty and failed', 'Red, green, blue and grey', 'Start, middle, end and pause'], answer: 0, explain: 'An enum makes sure that none is forgotten.' },
  { q: 'Where does an iOS app keep a login token?', options: ['In the Keychain', 'In UserDefaults', 'In the asset catalog'], answer: 0, explain: 'The Keychain is encrypted by the system.' },
  { q: 'In a UIViewRepresentable, where is the UIKit object made?', options: ['In makeUIView, once', 'In updateUIView, each time', 'In the coordinator'], answer: 0, explain: 'updateUIView only passes new values on.' },
  { q: 'What does a home screen widget give to iOS?', options: ['A timeline of prepared pictures', 'A program that runs all day', 'A web page'], answer: 0, explain: 'The system shows the right one at each time.' },
  { q: 'What does @Generable guarantee about the answer of a language model?', options: ['Its form, not its truth', 'Its truth', 'Its speed'], answer: 0, explain: 'Your code has to check the content.' },
  { q: 'Where do you measure the speed of an iOS app?', options: ['On a real, older phone with a release build', 'In the simulated phone with a debug build', 'In the preview'], answer: 0, explain: 'The Mac is much faster than the phone.' },
  { q: 'An iOS release crashes for 3% of the users on day two. First step?', options: ['Pause the phased release', 'Go back to the old version in the App Store', 'Wait until day seven'], answer: 0, explain: 'There is no way back; a new, higher version is needed.' }
);
