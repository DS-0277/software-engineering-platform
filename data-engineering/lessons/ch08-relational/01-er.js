// Data Engineering · Chapter 8 · Entity-relationship modelling
window.LESSONS.push({
  id: "er",
  title: "Entity-relationship modelling",
  summary: "Turn a business into tables: entities, attributes, relationships and cardinality, junction tables for many-to-many, and reading ER diagrams.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A school's first database gave each student a <code>course_id</code> column. It worked until a student signed up for a second course and the first one silently disappeared. The next version stored courses as <code>'Math,Art'</code>, and the report of Math students started including everyone in "Math II". Both bugs came from the model, before a single query was written.</p>`
    },
    {
      heading: "How it works",
      html: `<p><b>Entity-relationship (ER) modelling</b> describes what a business keeps track of before deciding on tables:</p><ul><li><b>Entities</b>: things with their own identity, such as Student, Course, Order, Product. Each becomes a table.</li><li><b>Attributes</b>: facts about an entity, such as a student's name. Each becomes a column.</li><li><b>Relationships</b>: how entities connect, with <b>cardinality</b>:<ul><li><b>One-to-one</b>: a user has one profile.</li><li><b>One-to-many</b>: a customer places many orders; the "many" side holds a foreign key to the "one" side.</li><li><b>Many-to-many</b>: students take many courses and courses have many students. This needs a <b>junction table</b> (also called an associative or bridge table), one row per pair.</li></ul></li></ul><p>A relationship can have attributes of its own: a grade belongs to a (student, course) pair, so it lives on the junction table.</p><p>In the diorama, model the enrolments three ways and ask "who takes Math?".</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>ER diagrams draw entities as boxes and relationships as lines. In <b>crow's foot notation</b>, a crow's foot means "many", a bar means "one", and a circle means "optional" (zero allowed). Reading <code>Customer ||--o{ Order</code>: one customer has zero or more orders; every order has exactly one customer.</p><p>Modelling goes in three steps: a <b>conceptual</b> model (entities and relationships, with the business), a <b>logical</b> model (attributes, keys, normalization, independent of a product), and a <b>physical</b> model (tables, types, indexes for a specific database).</p><p>Typical traps: hiding a relationship inside an attribute (a list in a column), modelling a relationship as an entity's attribute when it changes over time, and forgetting that "one" today often becomes "many" tomorrow (one address per customer, until shipping and billing differ).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>A <code>course_id</code> on students: Ana's Art enrolment overwrites Math; "who takes Math?" finds nobody.</li><li>A text list: all stored, but <code>LIKE '%Math%'</code> returns Ana and Ben (Math II), and no grade can be stored per course.</li><li>A junction table <code>enrollments(student_id, course_id, grade)</code>: three rows, an exact join, and grades where they belong.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Order lines are the many side of a one-to-many relationship. Count lines and total their prices per order.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Diagramming: <b>dbdiagram.io</b> (DBML), <b>Mermaid</b> erDiagram, <b>draw.io</b>, <b>Lucidchart</b>, <b>erwin</b>, <b>SqlDBM</b>. Database IDEs (<b>DBeaver</b>, <b>DataGrip</b>, pgAdmin) draw diagrams from existing schemas. dbt docs show lineage between models, which is related but not the same as an ER diagram.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Lists or JSON arrays</b> in a column instead of a child table.</li><li><b>A single foreign key</b> for what is really many-to-many.</li><li><b>Putting relationship facts</b> (grade, quantity, role) on one of the entities.</li><li><b>Modelling the screens</b> instead of the business.</li><li><b>Assuming "one"</b> where the business may later need "many".</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Start with entities and relationships, agreed with the business.</li><li>Ask "can there be more than one?" for every relationship.</li><li>Use junction tables for many-to-many, with a composite key.</li><li>Put attributes on the entity or relationship they describe.</li><li>Keep the diagram in version control next to the schema.</li></ol>`
    }
  ],
  recap: [
    "Entities become tables; attributes become columns.",
    "One-to-many: a foreign key on the many side.",
    "Many-to-many: a junction table.",
    "Relationship attributes live on the junction table.",
    "Model conceptually, then logically, then physically."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "er-rows",
      title: "Junction table size",
      instructions: "<p>A school has 2,000 students; each takes on average 5 courses out of 120. How many rows does the enrollments table hold?</p>",
      unit: "rows",
      answer: 10000,
      range: [10000, 10000],
      steps: "One row per student per course: 2,000 × 5 = 10,000. The number of courses does not matter.",
      hint: "One row per pair."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "er-card",
      title: "Name the cardinality",
      instructions: "<p>Classify each relationship.</p>",
      buckets: ["One-to-one", "One-to-many", "Many-to-many"],
      items: [
        { text: "Customer and their orders", bucket: "One-to-many", why: "Each order has one customer." },
        { text: "Orders and products", bucket: "Many-to-many", why: "Needs order lines." },
        { text: "User and their settings row", bucket: "One-to-one", why: "Exactly one each." },
        { text: "Authors and books", bucket: "Many-to-many", why: "Books can have several authors." },
        { text: "Department and its employees", bucket: "One-to-many", why: "Each employee in one department." }
      ],
      hint: "Can each side have more than one?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "er-qty",
      title: "Where does quantity go?",
      instructions: "<p>Orders contain products, and each product appears in an order with a quantity. Where is quantity stored?</p>",
      options: [
        { text: "On the order_lines junction table (order_id, product_id, quantity)", why: "Correct. It describes the pair." },
        { text: "On products", why: "A product has no single quantity across orders." },
        { text: "On orders", why: "An order has many products with different quantities." }
      ],
      answer: 0,
      hint: "What does quantity describe?"
    }
  ],
  quiz: [
    { q: "How is a many-to-many relationship stored?", options: ["As a list in a column", "With one foreign key", "In a junction table"], answer: 2, explain: "One row per pair." },
    { q: "In one-to-many, the foreign key goes on:", options: ["The one side", "The many side", "Both sides"], answer: 1, explain: "Each order points to its customer." },
    { q: "In crow's foot notation, the crow's foot means:", options: ["One", "Optional", "Many"], answer: 2, explain: "Three prongs." },
    { q: "Where does a grade for a student in a course belong?", options: ["On students", "On the enrollment (junction) row", "On courses"], answer: 1, explain: "It describes the pair." },
    { q: "Which model level picks data types and indexes?", options: ["Conceptual", "Logical", "Physical"], answer: 2, explain: "Product-specific." },
    { q: "Why avoid comma-separated lists in a column?", options: ["No joins, constraints or indexes on the values", "They use less space", "SQL forbids them"], answer: 0, explain: "Breaks first normal form." }
  ],
  project: {
    id: "er-project",
    title: "Model a clinic",
    kind: "decision",
    instructions: "<p>A clinic has patients, doctors, appointments (a patient with a doctor at a time, in a room), prescriptions (medicines with dose, per appointment), and doctors who work in several departments. Draw the model in words.</p>",
    prompts: [
      { label: "Entities and their key attributes.", rows: 4 },
      { label: "Relationships with cardinality, and junction tables.", rows: 4 }
    ],
    checklist: ["Appointment is an entity linking patient, doctor and room.", "Prescriptions link appointments to medicines with dose.", "Doctor–department is many-to-many.", "Every relationship has its cardinality."],
    model: "<p>Entities: patients, doctors, rooms, departments, medicines, appointments (id, patient_id, doctor_id, room_id, starts_at). Patients 1–many appointments; doctors 1–many appointments; rooms 1–many appointments. Prescriptions (appointment_id, medicine_id, dose, days) is the junction between appointments and medicines. doctor_departments (doctor_id, department_id) is the junction for many-to-many. Constraints: no two appointments in the same room at the same time.</p>",
    hint: "An appointment is more than a relationship; it has its own identity.",
    stretch: ["How would you prevent double-booking a room in the database itself?"]
  }
});
