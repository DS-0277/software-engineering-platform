window.LESSONS.push({
  id: 'time',
  title: 'Time and Durations',
  summary: 'Never again wonder whether a number means seconds or milliseconds.',
  sections: [
    {
      heading: 'Duration: a length of time with a unit',
      html: `
        <p>What does <code>timeout = 30</code> mean? Seconds, minutes, milliseconds? A <code>Duration</code> knows. You create one from a number with a property, calculate with it, and read it in any unit. It is a value class, so usually no object is created.</p>`,
      examples: [
        { code: kt`
import kotlin.time.Duration.Companion.hours
import kotlin.time.Duration.Companion.minutes
import kotlin.time.Duration.Companion.seconds

fun main() {
    val tea = 3.minutes + 30.seconds
    println(tea)
    println(tea * 2)
    println(tea.inWholeSeconds)
    println(8.hours / 90.minutes)            // duration / duration = a number
    println(if (tea > 3.minutes) "strong" else "weak")
}` }
      ]
    },
    {
      heading: 'Taking apart, writing, reading',
      html: `
        <p><code>toComponents</code> splits a duration into hours, minutes and so on. <code>Duration.parse</code> reads what <code>toString</code> writes, and also the ISO format of other systems. With <code>parseOrNull</code>, nonsense gives <code>null</code>.</p>`,
      examples: [
        { code: kt`
import kotlin.time.Duration
import kotlin.time.Duration.Companion.minutes
import kotlin.time.DurationUnit

fun Duration.clock() = toComponents { hours, minutes, seconds, _ ->
    listOf(hours, minutes, seconds).joinToString(":") { it.toString().padStart(2, '0') }
}

fun main() {
    println(95.minutes.clock())
    println(95.minutes.toString(DurationUnit.HOURS, 2))
    println(95.minutes.toIsoString())
    println(Duration.parse("1h 5m") == Duration.parse("PT1H5M"))
    println(Duration.parseOrNull("soon"))
}` }
      ]
    },
    {
      heading: 'Measuring',
      html: `
        <p><code>measureTime { }</code> gives a <code>Duration</code>, <code>measureTimedValue { }</code> also the result. They use a clock that only runs forward. The clock of the computer may jump, when it is set or synchronised.</p>`,
      examples: [
        { code: kt`
import kotlin.time.*

fun main() {
    val (sum, time) = measureTimedValue { (1..1_000).sum() }
    println("sum: $sum")
    println("less than a minute: \${time < Duration.parse("1m")}")
}` }
      ]
    },
    {
      heading: 'Instant: a point in time',
      html: `
        <p>An <code>Instant</code> is a moment that is the same for everybody on Earth. It is printed in UTC, with a <code>Z</code> at the end. Instant minus instant gives a duration, instant plus duration gives an instant. <code>Clock.System.now()</code> asks for the current one.</p>
        <p>For tests, pass a <code>Clock</code> as a parameter, so you can choose what time it is.</p>`,
      examples: [
        { code: kt`
import kotlin.time.Clock
import kotlin.time.Duration.Companion.hours
import kotlin.time.Instant

class Ticket(clock: Clock = Clock.System) {
    val bought = clock.now()
    fun isValid(at: Instant) = at - bought < 24.hours
}

fun main() {
    val noon = Instant.parse("2026-12-23T12:00:00Z")
    val ticket = Ticket(object : Clock { override fun now() = noon })
    println(ticket.bought)
    println(ticket.isValid(noon + 23.hours))
    println(ticket.isValid(noon + 25.hours))
}` }
      ]
    },
    {
      heading: 'Dates and time zones: kotlinx-datetime',
      html: `
        <p>"24 December" is no point in time: in Tokyo it begins earlier than in Lisbon. For dates, clock times and time zones there is the library <code>kotlinx-datetime</code>. On the JVM you can also use <code>java.time</code>, which has the same ideas.</p>
        <table class="tbl">
          <tr><td><code>LocalDate</code></td><td>a day in the calendar: a birthday</td></tr>
          <tr><td><code>LocalTime</code></td><td>a time on the clock: opening hours</td></tr>
          <tr><td><code>LocalDateTime</code></td><td>both, but without a zone: not yet a moment</td></tr>
          <tr><td><code>TimeZone</code></td><td>connects them with an <code>Instant</code></td></tr>
        </table>`,
      examples: [
        { noRun: true, code: kt`
import kotlinx.datetime.*

fun main() {
    val zone = TimeZone.of("Europe/Lisbon")
    val today = Clock.System.now().toLocalDateTime(zone).date
    val party = LocalDate(2027, 1, 31)
    println(today.daysUntil(party))
    println(party + DatePeriod(months = 1))          // 2027-02-28
    println(party.dayOfWeek)                          // SUNDAY
}` }
      ],
      tip: 'A day is not always 24 hours: when the clocks change, it has 23 or 25. So add <code>DatePeriod(days = 1)</code> to a date if you mean "tomorrow", and <code>24.hours</code> to an instant if you mean 24 hours.'
    }
  ],
  exercises: [
    {
      id: 'td-ago',
      title: 'How long ago?',
      instructions: `<p>Write <code>ago(then, now)</code> for a chat:</p>
        <ul>
          <li>less than a minute: <code>just now</code></li>
          <li>less than an hour: <code>5 min ago</code></li>
          <li>less than a day: <code>3 h ago</code></li>
          <li>otherwise: <code>1 day ago</code>, <code>2 days ago</code></li>
          <li>in the future: <code>just now</code> (the clock of the other phone is wrong)</li>
        </ul>`,
      starter: kt`
import kotlin.time.Duration.Companion.days
import kotlin.time.Duration.Companion.hours
import kotlin.time.Duration.Companion.minutes
import kotlin.time.Instant

fun ago(then: Instant, now: Instant): String = ""

fun main() {
    val now = Instant.parse("2026-12-23T12:00:00Z")
    println(ago(now - 5.minutes, now))
}`,
      hint: 'val d = now - then; when { d < 1.minutes -> ...; d < 1.hours -> "${d.inWholeMinutes} min ago" ... }',
      solution: kt`
import kotlin.time.Duration.Companion.days
import kotlin.time.Duration.Companion.hours
import kotlin.time.Duration.Companion.minutes
import kotlin.time.Instant

fun ago(then: Instant, now: Instant): String {
    val d = now - then
    return when {
        d < 1.minutes -> "just now"
        d < 1.hours -> "\${d.inWholeMinutes} min ago"
        d < 1.days -> "\${d.inWholeHours} h ago"
        d < 2.days -> "1 day ago"
        else -> "\${d.inWholeDays} days ago"
    }
}

fun main() {
    val now = Instant.parse("2026-12-23T12:00:00Z")
    println(ago(now - 5.minutes, now))
}`,
      tests: kt`
val t = kotlin.time.Instant.parse("2026-12-23T12:00:00Z")
test("short") { assertEquals("just now", ago(t, t)); assertEquals("just now", ago(t - 0.9.minutes, t)); assertEquals("1 min ago", ago(t - 1.minutes, t)); assertEquals("59 min ago", ago(t - 59.9.minutes, t)) }
test("hours and days") { assertEquals("1 h ago", ago(t - 1.hours, t)); assertEquals("23 h ago", ago(t - 23.5.hours, t)); assertEquals("1 day ago", ago(t - 24.hours, t)); assertEquals("1 day ago", ago(t - 47.hours, t)); assertEquals("2 days ago", ago(t - 2.days, t)) }
test("the future") { assertEquals("just now", ago(t + 3.hours, t)) }`
    }
  ],
  quiz: [
    { q: 'What is the type of <code>8.hours / 90.minutes</code>?', options: ['Duration', 'Double', 'Int', 'It does not compile'], answer: 1, explain: 'How often does one fit into the other? 5.33 times.' },
    { q: 'Which type fits a birthday?', options: ['Instant', 'LocalDate', 'Duration', 'LocalDateTime'], answer: 1, explain: 'It is a day in the calendar, without a time or a zone.' },
    { q: 'Why does <code>measureTime</code> not use <code>Clock.System</code>?', options: ['It is too slow', 'The clock of the computer can jump', 'It is only for the JVM', 'It does'], answer: 1, explain: 'A monotonic clock only runs forward.' },
    { q: 'What is <code>Instant - Instant</code>?', options: ['An Instant', 'A Duration', 'A Long', 'A LocalDate'], answer: 1, explain: 'The time between the two.' }
  ],
  project: {
    id: 'td-timesheet',
    title: 'Project: The timesheet',
    instructions: `<p>A small tool writes down when people start and stop working on something. Each line of its file looks like this:</p>
      <p><code>2026-12-23T09:00:00Z start tea-app</code><br><code>2026-12-23T10:30:00Z stop</code></p>
      <ol>
        <li><code>parseLine(text)</code> returns an <code>Entry</code>: <code>Start(at, task)</code> or <code>Stop(at)</code>. For a line that makes no sense it returns <code>null</code>.</li>
        <li><code>totals(lines, now)</code> returns a <code>Map&lt;String, Duration&gt;</code> with the time for each task. Ignore lines that make no sense.
          <ul>
            <li>A new <code>start</code> while another task is running ends that task at this moment.</li>
            <li>A <code>stop</code> without a task does nothing.</li>
            <li>If a task is still running at the end, count it until <code>now</code>.</li>
          </ul></li>
        <li><code>report(totals)</code> returns lines such as <code>tea-app  1h 30m  75%</code>: the longest first, the name padded to the longest name, two spaces, the duration, two spaces, and the share of the whole in percent, rounded.</li>
        <li><code>toJson(totals)</code> returns the minutes: <code>{"tea-app":90,"mail":30}</code>, in the order of the map.</li>
      </ol>`,
    starter: kt`
import kotlin.math.roundToInt
import kotlin.time.Duration
import kotlin.time.Instant

sealed interface Entry { val at: Instant }
data class Start(override val at: Instant, val task: String) : Entry
data class Stop(override val at: Instant) : Entry

fun parseLine(text: String): Entry? = null
fun totals(lines: Sequence<String>, now: Instant): Map<String, Duration> = emptyMap()
fun report(totals: Map<String, Duration>): List<String> = emptyList()
fun toJson(totals: Map<String, Duration>): String = "{}"

fun main() {
    val file = """
        2026-12-23T09:00:00Z start tea-app
        2026-12-23T10:30:00Z start mail
        2026-12-23T11:00:00Z stop
    """.trimIndent()
    val result = totals(file.lineSequence(), Instant.parse("2026-12-23T12:00:00Z"))
    report(result).forEach { println(it) }
    println(toJson(result))
}`,
    hint: 'Instant.parseOrNull(text) helps with nonsense. Keep var running: Start? = null and one local function finish(at) that adds at - running.at to the map. report: total = totals.values.fold(Duration.ZERO, Duration::plus), share = (d / total * 100).roundToInt().',
    solution: kt`
import kotlin.math.roundToInt
import kotlin.time.Duration
import kotlin.time.Instant

sealed interface Entry { val at: Instant }
data class Start(override val at: Instant, val task: String) : Entry
data class Stop(override val at: Instant) : Entry

fun parseLine(text: String): Entry? {
    val words = text.trim().split(" ").filter { it.isNotEmpty() }
    val at = words.firstOrNull()?.let { Instant.parseOrNull(it) } ?: return null
    return when (words.getOrNull(1)) {
        "start" -> words.getOrNull(2)?.let { Start(at, it) }
        "stop" -> Stop(at)
        else -> null
    }
}

fun totals(lines: Sequence<String>, now: Instant): Map<String, Duration> {
    val result = linkedMapOf<String, Duration>()
    var running: Start? = null

    fun finish(at: Instant) {
        val start = running ?: return
        result[start.task] = (result[start.task] ?: Duration.ZERO) + (at - start.at)
        running = null
    }

    for (entry in lines.mapNotNull(::parseLine)) {
        finish(entry.at)
        if (entry is Start) running = entry
    }
    finish(now)
    return result
}

fun report(totals: Map<String, Duration>): List<String> {
    val whole = totals.values.fold(Duration.ZERO, Duration::plus)
    val width = totals.keys.maxOfOrNull { it.length } ?: 0
    return totals.entries.sortedByDescending { it.value }.map { (task, time) ->
        "\${task.padEnd(width)}  $time  \${(time / whole * 100).roundToInt()}%"
    }
}

fun toJson(totals: Map<String, Duration>): String =
    totals.entries.joinToString(",", "{", "}") { (task, time) -> "\"$task\":\${time.inWholeMinutes}" }

fun main() {
    val file = """
        2026-12-23T09:00:00Z start tea-app
        2026-12-23T10:30:00Z start mail
        2026-12-23T11:00:00Z stop
    """.trimIndent()
    val result = totals(file.lineSequence(), Instant.parse("2026-12-23T12:00:00Z"))
    report(result).forEach { println(it) }
    println(toJson(result))
}`,
    tests: kt`
fun at(time: String) = Instant.parse("2026-12-23T" + time + ":00Z")
fun min(n: Int) = Duration.parse(n.toString() + "m")
test("parseLine") { assertEquals(Start(at("09:00"), "tea"), parseLine("2026-12-23T09:00:00Z start tea")); assertEquals(Stop(at("09:00")), parseLine("2026-12-23T09:00:00Z stop")); listOf("", "hello", "2026-12-23T09:00:00Z", "2026-12-23T09:00:00Z start", "2026-12-23T09:00:00Z jump", "99 stop").forEach { assertEquals(null, parseLine(it), it) } }
test("start ends the task before") { assertEquals(mapOf("a" to min(90), "b" to min(30)), totals(sequenceOf("2026-12-23T09:00:00Z start a", "2026-12-23T10:30:00Z start b", "2026-12-23T11:00:00Z stop"), at("12:00"))) }
test("adds up, ignores nonsense, counts until now") { assertEquals(mapOf("a" to min(75)), totals(sequenceOf("2026-12-23T08:00:00Z stop", "2026-12-23T09:00:00Z start a", "# lunch", "2026-12-23T10:00:00Z stop", "2026-12-23T11:00:00Z start a"), at("11:15"))) }
test("report") { assertEquals(listOf("tea-app  1h 30m  75%", "mail     30m  25%"), report(mapOf("mail" to min(30), "tea-app" to min(90)))); assertEquals(emptyList<String>(), report(emptyMap())) }
test("toJson") { assertEquals("{\"tea-app\":90,\"mail\":30}", toJson(mapOf("tea-app" to min(90), "mail" to min(30)))) }`
  }
});
