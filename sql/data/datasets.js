/*
 * The practice databases of the SQL course. Every Run starts from a fresh copy.
 *
 * Each table lists its columns as [name, type, options]:
 *   types:   int, text, money (exact, 2 decimals), real, date, timestamp, bool,
 *            json (TEXT in SQLite, JSONB in PostgreSQL)
 *   options: 'pk' (primary key, numbered automatically), 'not null', 'unique',
 *            'ref table' (a foreign key to that table's id)
 * sqlcore.js turns this into CREATE TABLE and INSERT statements for SQLite or
 * PostgreSQL, so the same data works on both engines.
 */
(function () {
  var D = window.SQL_DATASETS = {};

  /* ---------------------------------------------------------------- Bookshop */
  D.bookshop = {
    title: 'Bookshop',
    blurb: 'A small online bookshop: authors, books, customers, orders and the books in each order.',
    tables: [
      {
        name: 'authors',
        columns: [['id', 'int', 'pk'], ['name', 'text', 'not null'], ['country', 'text'], ['born', 'int']],
        rows: [
          [1, 'Jane Austen', 'England', 1775],
          [2, 'George Orwell', 'England', 1903],
          [3, 'Toni Morrison', 'USA', 1931],
          [4, 'Haruki Murakami', 'Japan', 1949],
          [5, 'Chimamanda Ngozi Adichie', 'Nigeria', 1977],
          [6, 'Agatha Christie', 'England', 1890],
          [7, 'Isaac Asimov', 'USA', 1920],
          [8, 'Ursula K. Le Guin', 'USA', 1929],
          [9, 'Elena Ferrante', null, null]
        ]
      },
      {
        name: 'books',
        columns: [['id', 'int', 'pk'], ['title', 'text', 'not null'], ['author_id', 'int', 'ref authors'], ['genre', 'text'],
          ['price', 'money'], ['pages', 'int'], ['published', 'int'], ['stock', 'int']],
        rows: [
          [1, 'Pride and Prejudice', 1, 'Classic', 8.99, 432, 1813, 12],
          [2, 'Emma', 1, 'Classic', 7.50, 474, 1815, 4],
          [3, 'Nineteen Eighty-Four', 2, 'Science Fiction', 9.99, 328, 1949, 20],
          [4, 'Animal Farm', 2, 'Classic', 6.99, 112, 1945, 0],
          [5, 'Beloved', 3, 'Literary', 12.50, 324, 1987, 7],
          [6, 'Song of Solomon', 3, 'Literary', 13.25, 337, 1977, 3],
          [7, 'Norwegian Wood', 4, 'Literary', 11.00, 296, 1987, 9],
          [8, 'Kafka on the Shore', 4, 'Fantasy', 14.99, 505, 2002, 5],
          [9, '1Q84', 4, 'Fantasy', 18.99, 928, 2009, 2],
          [10, 'Americanah', 5, 'Literary', 15.99, 477, 2013, 11],
          [11, 'Half of a Yellow Sun', 5, 'Historical', 13.99, 433, 2006, 6],
          [12, 'Murder on the Orient Express', 6, 'Mystery', 8.50, 256, 1934, 15],
          [13, 'And Then There Were None', 6, 'Mystery', 8.50, 272, 1939, 10],
          [14, 'The ABC Murders', 6, 'Mystery', 7.99, 256, 1936, 0],
          [15, 'Foundation', 7, 'Science Fiction', 10.99, 255, 1951, 8],
          [16, 'I, Robot', 7, 'Science Fiction', 9.50, 253, 1950, 14],
          [17, 'The Left Hand of Darkness', 8, 'Science Fiction', 12.00, 304, 1969, 6],
          [18, 'A Wizard of Earthsea', 8, 'Fantasy', 9.99, 183, 1968, 13],
          [19, 'The Dispossessed', 8, 'Science Fiction', 13.50, 387, 1974, 1],
          [20, 'Untitled Manuscript', null, null, null, null, null, 0]
        ]
      },
      {
        name: 'customers',
        columns: [['id', 'int', 'pk'], ['name', 'text', 'not null'], ['email', 'text', 'unique'], ['city', 'text'], ['joined', 'date']],
        rows: [
          [1, 'Amara Okafor', 'amara@example.com', 'London', '2023-01-14'],
          [2, 'Ben Carter', 'ben.c@example.com', 'Manchester', '2023-02-02'],
          [3, 'Chen Wei', 'chenwei@example.com', 'London', '2023-03-21'],
          [4, 'Diana Rossi', null, 'Bristol', '2023-05-09'],
          [5, 'Emil Novak', 'emil@example.com', 'Leeds', '2023-06-30'],
          [6, 'Fatima Khan', 'fatima.k@example.com', 'Manchester', '2023-08-11'],
          [7, 'George Smith', 'gsmith@example.com', 'London', '2023-10-05'],
          [8, 'Hana Sato', 'hana@example.com', null, '2024-01-17'],
          [9, 'Ivan Petrov', 'ivan.p@example.com', 'Bristol', '2024-02-28'],
          [10, 'Julia Santos', 'julia@example.com', 'Leeds', '2024-04-03'],
          [11, 'Kofi Mensah', 'kofi@example.com', 'London', '2024-06-19'],
          [12, 'Lena Fischer', null, 'Edinburgh', '2024-09-01']
        ]
      },
      {
        name: 'orders',
        columns: [['id', 'int', 'pk'], ['customer_id', 'int', 'ref customers'], ['order_date', 'date', 'not null'],
          ['status', 'text', 'not null'], ['shipped_date', 'date']],
        rows: [
          [1, 1, '2024-01-05', 'delivered', '2024-01-07'],
          [2, 2, '2024-01-12', 'delivered', '2024-01-15'],
          [3, 3, '2024-01-20', 'delivered', '2024-01-22'],
          [4, 1, '2024-02-03', 'delivered', '2024-02-05'],
          [5, 5, '2024-02-14', 'delivered', '2024-02-16'],
          [6, 6, '2024-02-21', 'cancelled', null],
          [7, 3, '2024-03-02', 'delivered', '2024-03-04'],
          [8, 7, '2024-03-15', 'delivered', '2024-03-18'],
          [9, 2, '2024-03-28', 'delivered', '2024-03-30'],
          [10, 8, '2024-04-06', 'delivered', '2024-04-09'],
          [11, 1, '2024-04-18', 'delivered', '2024-04-19'],
          [12, 9, '2024-05-02', 'delivered', '2024-05-06'],
          [13, 4, '2024-05-11', 'delivered', '2024-05-13'],
          [14, 10, '2024-05-25', 'cancelled', null],
          [15, 3, '2024-06-07', 'delivered', '2024-06-10'],
          [16, 6, '2024-06-19', 'delivered', '2024-06-21'],
          [17, 11, '2024-07-04', 'delivered', '2024-07-08'],
          [18, 5, '2024-07-22', 'delivered', '2024-07-24'],
          [19, 7, '2024-08-09', 'delivered', '2024-08-12'],
          [20, 1, '2024-08-30', 'delivered', '2024-09-02'],
          [21, 2, '2024-09-14', 'delivered', '2024-09-16'],
          [22, 9, '2024-10-01', 'delivered', '2024-10-04'],
          [23, 3, '2024-10-19', 'shipped', '2024-10-21'],
          [24, 11, '2024-11-08', 'shipped', '2024-11-11'],
          [25, 6, '2024-11-25', 'shipped', '2024-11-27'],
          [26, 1, '2024-12-03', 'pending', null],
          [27, 10, '2024-12-09', 'pending', null],
          [28, 8, '2024-12-12', 'pending', null]
        ]
      },
      {
        name: 'order_items',
        columns: [['id', 'int', 'pk'], ['order_id', 'int', 'ref orders'], ['book_id', 'int', 'ref books'],
          ['quantity', 'int', 'not null'], ['unit_price', 'money', 'not null']],
        rows: [
          [1, 1, 1, 1, 8.99], [2, 1, 3, 2, 9.99], [3, 2, 12, 1, 8.50], [4, 3, 7, 1, 11.00], [5, 3, 8, 1, 14.99],
          [6, 4, 2, 1, 7.50], [7, 5, 15, 2, 10.99], [8, 5, 16, 1, 9.50], [9, 6, 10, 1, 15.99], [10, 7, 9, 1, 18.99],
          [11, 8, 13, 3, 8.50], [12, 9, 3, 1, 9.99], [13, 9, 4, 1, 6.99], [14, 10, 18, 2, 9.99], [15, 11, 5, 1, 12.50],
          [16, 11, 10, 1, 15.99], [17, 12, 17, 1, 12.00], [18, 13, 1, 1, 8.99], [19, 13, 12, 1, 8.50], [20, 14, 11, 1, 13.99],
          [21, 15, 3, 1, 9.99], [22, 15, 15, 1, 10.99], [23, 16, 7, 2, 11.00], [24, 17, 10, 1, 15.99], [25, 17, 11, 1, 13.99],
          [26, 18, 19, 1, 13.50], [27, 19, 13, 1, 8.50], [28, 19, 14, 1, 7.99], [29, 20, 8, 1, 14.99], [30, 21, 16, 2, 9.50],
          [31, 22, 6, 1, 13.25], [32, 23, 3, 1, 9.99], [33, 23, 18, 1, 9.99], [34, 24, 5, 1, 12.50], [35, 25, 12, 2, 8.50],
          [36, 26, 9, 1, 18.99], [37, 26, 1, 1, 8.99], [38, 27, 17, 1, 12.00], [39, 28, 15, 1, 10.99], [40, 20, 3, 1, 8.99]
        ]
      }
    ]
  };

  /* ------------------------------------------------------------------ School */
  D.school = {
    title: 'School',
    blurb: 'A school: students, teachers, courses, and which students are enrolled in which course (with their grade).',
    tables: [
      {
        name: 'teachers',
        columns: [['id', 'int', 'pk'], ['name', 'text', 'not null'], ['subject', 'text'], ['hired', 'date']],
        rows: [
          [1, 'Ms. Adeyemi', 'Mathematics', '2015-09-01'],
          [2, 'Mr. Brooks', 'Science', '2018-01-08'],
          [3, 'Mrs. Costa', 'English', '2012-09-01'],
          [4, 'Dr. Dubois', 'Science', '2020-09-01'],
          [5, 'Mr. Eriksen', 'History', '2022-01-10']
        ]
      },
      {
        name: 'students',
        columns: [['id', 'int', 'pk'], ['name', 'text', 'not null'], ['year', 'int', 'not null'], ['birth_date', 'date'], ['house', 'text']],
        rows: [
          [1, 'Ada', 10, '2009-03-14', 'Red'], [2, 'Ben', 10, '2009-07-02', 'Blue'], [3, 'Cleo', 11, '2008-11-23', 'Green'],
          [4, 'Dev', 11, '2008-05-30', 'Red'], [5, 'Eva', 12, '2007-01-19', 'Blue'], [6, 'Finn', 12, '2007-09-08', 'Green'],
          [7, 'Gia', 10, '2009-12-01', 'Green'], [8, 'Hugo', 11, '2008-02-17', 'Blue'], [9, 'Iris', 12, '2007-06-25', 'Red'],
          [10, 'Jon', 10, '2009-10-10', null], [11, 'Kim', 11, '2008-08-08', 'Red'], [12, 'Leo', 12, '2007-04-04', 'Blue']
        ]
      },
      {
        name: 'courses',
        columns: [['id', 'int', 'pk'], ['title', 'text', 'not null'], ['teacher_id', 'int', 'ref teachers'], ['room', 'text'], ['credits', 'int']],
        rows: [
          [1, 'Algebra', 1, 'M1', 4], [2, 'Statistics', 1, 'M2', 3], [3, 'Biology', 2, 'S1', 4], [4, 'Chemistry', 4, 'S2', 4],
          [5, 'Physics', 4, 'S2', 4], [6, 'Creative Writing', 3, 'E1', 2], [7, 'World History', 5, 'H1', 3], [8, 'Robotics', null, 'S3', 2]
        ]
      },
      {
        name: 'enrollments',
        columns: [['student_id', 'int', 'ref students'], ['course_id', 'int', 'ref courses'], ['grade', 'int'], ['term', 'text', 'not null']],
        primaryKey: ['student_id', 'course_id'],
        rows: [
          [1, 1, 92, '2024-autumn'], [1, 3, 85, '2024-autumn'], [1, 6, 78, '2024-autumn'],
          [2, 1, 67, '2024-autumn'], [2, 7, 74, '2024-autumn'],
          [3, 2, 88, '2024-autumn'], [3, 4, 91, '2024-autumn'], [3, 5, 79, '2024-autumn'],
          [4, 1, 55, '2024-autumn'], [4, 3, 62, '2024-autumn'], [4, 7, 70, '2024-autumn'],
          [5, 2, 95, '2024-autumn'], [5, 5, 98, '2024-autumn'], [5, 4, 93, '2024-autumn'],
          [6, 6, 81, '2024-autumn'], [6, 7, 86, '2024-autumn'],
          [7, 1, 73, '2024-autumn'], [7, 3, null, '2024-autumn'],
          [8, 4, 68, '2024-autumn'], [8, 2, 72, '2024-autumn'],
          [9, 5, 84, '2024-autumn'], [9, 6, 90, '2024-autumn'], [9, 7, 77, '2024-autumn'],
          [11, 3, 59, '2024-autumn'], [11, 1, 81, '2024-autumn'],
          [12, 2, null, '2024-autumn'], [12, 5, 66, '2024-autumn']
        ]
      }
    ]
  };

  /* ----------------------------------------------------------------- Company */
  D.company = {
    title: 'Company',
    blurb: 'A company: departments, employees (each with a manager, who is also an employee), projects and who works on them.',
    tables: [
      {
        name: 'departments',
        columns: [['id', 'int', 'pk'], ['name', 'text', 'not null'], ['city', 'text'], ['budget', 'money']],
        rows: [
          [1, 'Executive', 'London', 500000], [2, 'Engineering', 'London', 1200000], [3, 'Sales', 'Manchester', 650000],
          [4, 'Marketing', 'London', 400000], [5, 'Support', 'Leeds', 300000], [6, 'Research', 'Cambridge', 250000]
        ]
      },
      {
        name: 'employees',
        columns: [['id', 'int', 'pk'], ['name', 'text', 'not null'], ['title', 'text'], ['department_id', 'int', 'ref departments'],
          ['manager_id', 'int', 'ref employees'], ['salary', 'money'], ['hired', 'date']],
        rows: [
          [1, 'Grace Hopper', 'CEO', 1, null, 210000, '2014-03-01'],
          [2, 'Alan Turing', 'CTO', 2, 1, 175000, '2015-06-15'],
          [3, 'Katherine Johnson', 'Head of Sales', 3, 1, 140000, '2016-01-11'],
          [4, 'Margaret Hamilton', 'Engineering Manager', 2, 2, 135000, '2016-09-05'],
          [5, 'Linus Torvalds', 'Senior Engineer', 2, 4, 118000, '2017-04-03'],
          [6, 'Ada Lovelace', 'Senior Engineer', 2, 4, 121000, '2018-02-19'],
          [7, 'Dennis Ritchie', 'Engineer', 2, 4, 96000, '2020-07-01'],
          [8, 'Barbara Liskov', 'Engineer', 2, 4, 99000, '2021-03-15'],
          [9, 'Tim Berners-Lee', 'Sales Manager', 3, 3, 98000, '2018-11-12'],
          [10, 'Radia Perlman', 'Account Executive', 3, 9, 72000, '2019-05-20'],
          [11, 'Frances Allen', 'Account Executive', 3, 9, 69000, '2022-01-04'],
          [12, 'Hedy Lamarr', 'Head of Marketing', 4, 1, 112000, '2017-08-28'],
          [13, 'Annie Easley', 'Marketing Specialist', 4, 12, 64000, '2021-10-18'],
          [14, 'John Backus', 'Support Lead', 5, 3, 70000, '2019-02-25'],
          [15, 'Jean Bartik', 'Support Agent', 5, 14, 48000, '2023-06-12'],
          [16, 'Ken Thompson', 'Support Agent', 5, 14, 47000, '2024-01-08'],
          [17, 'Donald Knuth', 'Contractor', null, null, null, '2024-05-01']
        ]
      },
      {
        name: 'projects',
        columns: [['id', 'int', 'pk'], ['name', 'text', 'not null'], ['department_id', 'int', 'ref departments'], ['start_date', 'date'], ['end_date', 'date']],
        rows: [
          [1, 'Website relaunch', 2, '2024-01-15', '2024-06-30'],
          [2, 'Mobile app', 2, '2024-03-01', null],
          [3, 'Spring campaign', 4, '2024-02-01', '2024-04-30'],
          [4, 'CRM migration', 3, '2024-05-15', '2024-09-30'],
          [5, 'Help centre', 5, '2024-07-01', null],
          [6, 'AI research', 6, '2025-01-06', null]
        ]
      },
      {
        name: 'assignments',
        columns: [['employee_id', 'int', 'ref employees'], ['project_id', 'int', 'ref projects'], ['role', 'text'], ['hours', 'int']],
        primaryKey: ['employee_id', 'project_id'],
        rows: [
          [4, 1, 'lead', 320], [5, 1, 'developer', 610], [7, 1, 'developer', 540], [13, 1, 'designer', 120],
          [6, 2, 'lead', 450], [8, 2, 'developer', 380], [5, 2, 'developer', 150],
          [12, 3, 'lead', 200], [13, 3, 'designer', 260],
          [9, 4, 'lead', 180], [10, 4, 'analyst', 220], [11, 4, 'analyst', 140], [7, 4, 'developer', 90],
          [14, 5, 'lead', 160], [15, 5, 'writer', 240], [16, 5, 'writer', 210]
        ]
      }
    ]
  };

  /* --------------------------------------------------------------- Streaming */
  // plays are made by a fixed pseudo-random sequence, so every Run gets the same data
  var plays = (function () {
    var seed = 20250101;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    var out = [], id = 1;
    var active = { 1: [0, 89], 2: [0, 89], 3: [0, 40], 4: [10, 89], 5: [0, 89], 6: [30, 89], 7: [0, 15], 8: [45, 89], 9: [60, 89], 10: [0, 89] };
    var fav = { 1: [1, 2, 3], 2: [4, 5, 6], 3: [7, 8], 4: [9, 10, 1], 5: [11, 12, 13], 6: [14, 15, 2], 7: [3, 6], 8: [5, 9, 11], 9: [12, 14], 10: [1, 7, 13] };
    for (var day = 0; day < 90; day++) {
      for (var u = 1; u <= 10; u++) {
        var a = active[u];
        if (day < a[0] || day > a[1]) continue;
        if (rnd() < 0.55) continue;
        var n = 1 + Math.floor(rnd() * 3);
        for (var k = 0; k < n; k++) {
          var list = fav[u];
          var song = rnd() < 0.7 ? list[Math.floor(rnd() * list.length)] : 1 + Math.floor(rnd() * 15);
          var d = new Date(Date.UTC(2025, 0, 1 + day, 7 + Math.floor(rnd() * 16), Math.floor(rnd() * 60), 0));
          var ts = d.toISOString().slice(0, 19).replace('T', ' ');
          var seconds = rnd() < 0.15 ? 10 + Math.floor(rnd() * 50) : 120 + Math.floor(rnd() * 120);
          out.push([id++, u, song, ts, seconds]);
        }
      }
    }
    return out;
  })();

  D.streaming = {
    title: 'Streaming',
    blurb: 'A music streaming app: users, songs, every play (with a timestamp) from January to March 2025, and subscriptions.',
    tables: [
      {
        name: 'users',
        columns: [['id', 'int', 'pk'], ['username', 'text', 'not null'], ['country', 'text'], ['signed_up', 'date'], ['plan', 'text']],
        rows: [
          [1, 'nova', 'UK', '2024-11-02', 'premium'], [2, 'kai', 'Japan', '2024-11-15', 'free'], [3, 'lumi', 'Finland', '2024-12-01', 'free'],
          [4, 'rio', 'Brazil', '2025-01-10', 'premium'], [5, 'zara', 'UK', '2024-10-20', 'family'], [6, 'omar', 'Egypt', '2025-01-28', 'free'],
          [7, 'mei', 'China', '2024-12-18', 'free'], [8, 'theo', 'France', '2025-02-14', 'premium'], [9, 'ana', 'Spain', '2025-03-01', 'free'],
          [10, 'sam', 'USA', '2024-09-09', 'family']
        ]
      },
      {
        name: 'songs',
        columns: [['id', 'int', 'pk'], ['title', 'text', 'not null'], ['artist', 'text', 'not null'], ['genre', 'text'], ['seconds', 'int'], ['released', 'int']],
        rows: [
          [1, 'Midnight Train', 'The Night Owls', 'Rock', 245, 2019], [2, 'Paper Planes', 'The Night Owls', 'Rock', 198, 2021],
          [3, 'Golden Hour', 'Luna Vega', 'Pop', 211, 2022], [4, 'Neon Rain', 'Luna Vega', 'Pop', 189, 2023],
          [5, 'Slow River', 'Amani', 'Soul', 263, 2018], [6, 'Blue Monday Morning', 'Amani', 'Soul', 240, 2020],
          [7, 'Static', 'Pixel Drift', 'Electronic', 302, 2022], [8, 'Afterglow', 'Pixel Drift', 'Electronic', 276, 2024],
          [9, 'Wildflowers', 'Juniper', 'Folk', 225, 2017], [10, 'Northern Lights', 'Juniper', 'Folk', 251, 2024],
          [11, 'Concrete Jungle', 'MC Atlas', 'Hip-Hop', 207, 2021], [12, 'Gravity', 'MC Atlas', 'Hip-Hop', 219, 2023],
          [13, 'Clair Obscur', 'Orchestra Nova', 'Classical', 412, 2016], [14, 'Summer Daze', 'Luna Vega', 'Pop', 176, 2024],
          [15, 'Echoes', 'The Night Owls', 'Rock', 288, 2024]
        ]
      },
      {
        name: 'plays',
        columns: [['id', 'int', 'pk'], ['user_id', 'int', 'ref users'], ['song_id', 'int', 'ref songs'], ['played_at', 'timestamp', 'not null'], ['seconds_played', 'int']],
        rows: plays
      },
      {
        name: 'subscriptions',
        columns: [['id', 'int', 'pk'], ['user_id', 'int', 'ref users'], ['plan', 'text', 'not null'], ['started', 'date', 'not null'], ['ended', 'date'], ['monthly_fee', 'money']],
        rows: [
          [1, 1, 'free', '2024-11-02', '2024-12-01', 0], [2, 1, 'premium', '2024-12-01', null, 10.99],
          [3, 2, 'free', '2024-11-15', null, 0], [4, 3, 'free', '2024-12-01', null, 0],
          [5, 4, 'premium', '2025-01-10', null, 10.99], [6, 5, 'premium', '2024-10-20', '2025-01-20', 10.99],
          [7, 5, 'family', '2025-01-20', null, 16.99], [8, 6, 'free', '2025-01-28', null, 0],
          [9, 7, 'free', '2024-12-18', null, 0], [10, 8, 'premium', '2025-02-14', null, 10.99],
          [11, 9, 'free', '2025-03-01', null, 0], [12, 10, 'family', '2024-09-09', null, 16.99]
        ]
      }
    ]
  };

  /* ---------------------------------------------------------------- Profiles */
  D.profiles = {
    title: 'App profiles (JSON)',
    blurb: 'App users whose settings are stored as JSON: device, app version, dark mode and a list of tags.',
    tables: [
      {
        name: 'profiles',
        columns: [['id', 'int', 'pk'], ['name', 'text', 'not null'], ['settings', 'json']],
        rows: [
          [1, 'Amara', '{"device": "phone", "app": {"version": "2.1", "dark_mode": true}, "tags": ["fiction", "sale"]}'],
          [2, 'Ben', '{"device": "laptop", "app": {"version": "2.0", "dark_mode": false}, "tags": ["history"]}'],
          [3, 'Chloe', '{"device": "phone", "app": {"version": "2.1", "dark_mode": false}, "tags": []}'],
          [4, 'Dev', '{"device": "tablet", "app": {"version": "1.9", "dark_mode": true}, "tags": ["fiction", "kids", "sale"]}'],
          [5, 'Eve', '{"device": "phone", "tags": ["poetry"]}'],
          [6, 'Femi', '{"device": "laptop", "app": {"version": "2.1", "dark_mode": true}, "tags": ["sale"]}']
        ]
      }
    ]
  };

  /* ------------------------------------------------------------------ Messy */
  D.messy = {
    title: 'Messy import',
    blurb: 'A raw spreadsheet import of newsletter signups, full of typical mistakes to clean up: spaces, mixed case, blanks, odd dates and duplicates.',
    tables: [
      {
        name: 'signups_raw',
        columns: [['id', 'int', 'pk'], ['full_name', 'text'], ['email', 'text'], ['city', 'text'], ['signup_date', 'text'], ['amount', 'text']],
        rows: [
          [1, 'Ada Lovelace', 'ada@example.com', 'London', '2025-01-03', '12.50'],
          [2, '  grace hopper ', 'Grace@Example.com', 'new york', '2025-01-04', '8'],
          [3, 'ALAN TURING', 'alan@example.com', ' London', '05/01/2025', '15.00'],
          [4, 'Ada Lovelace', 'ADA@example.com ', 'London', '2025-01-03', '12.50'],
          [5, 'Katherine Johnson', 'katherine@example', 'Hampton', '2025-01-07', ''],
          [6, 'Tim Berners-Lee', 'tim@example.com', 'N/A', '2025/01/08', '20'],
          [7, '', 'nobody@example.com', '', '', '0'],
          [8, 'Radia Perlman', 'radia@example.com', 'Boston', '09/01/2025', ' 9.99 '],
          [9, 'Margaret Hamilton', 'margaret@example.com', 'BOSTON', '2025-01-10', '-5'],
          [10, 'grace hopper', 'grace@example.com', 'New York', '2025-01-11', '8'],
          [11, 'Linus Torvalds', 'linus@example.com', 'Helsinki', '2025-01-12', '30'],
          [12, 'Barbara Liskov', null, 'Boston', '2025-01-13', '11'],
          [13, 'Hedy Lamarr', 'hedy@example.com', 'vienna', '14/01/2025', '7.5'],
          [14, 'Frances Allen', 'frances@example.com', 'Peru ', '2025-01-15', 'N/A']
        ]
      }
    ]
  };

  /* ------------------------------------------------------------------- Empty */
  D.empty = {
    title: 'Empty database',
    blurb: 'No tables at all. Create your own!',
    tables: []
  };
})();
