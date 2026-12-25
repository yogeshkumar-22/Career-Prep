// 100 SQL Interview Questions extracted and curated from the SQL Interview Questions PDF
export const SQL_INTERVIEW_QUESTIONS = [
  {
    id: 'iq-sql-1',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP', 'Amazon'],
    question: '1. What is SQL?',
    shortAnswer:
      'Structured Query Language (SQL) is a declarative database language used to create, access, query, and manipulate relational databases to support software applications.',
    followUp: 'Why is SQL called a declarative language rather than a procedural one?',
  },
  {
    id: 'iq-sql-2',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP', 'JP Morgan'],
    question: '2. What are the different types of statements supported by SQL?',
    shortAnswer:
      'SQL statements are grouped into: 1) DDL (Data Definition Language: CREATE, ALTER, DROP, TRUNCATE) for defining schema structure; 2) DML (Data Manipulation Language: INSERT, UPDATE, DELETE, and SELECT) for manipulating records; 3) DCL (Data Control Language: GRANT, REVOKE) for permissions.',
    followUp: 'Where do TCL statements like COMMIT, ROLLBACK, and SAVEPOINT fit in?',
  },
  {
    id: 'iq-sql-3',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '3. What is DBMS?',
    shortAnswer:
      'A Database Management System (DBMS) is software that controls the creation, maintenance, querying, and secure use of a database rather than saving raw data in flat file systems.',
    followUp: 'What problems of flat file systems does a DBMS solve?',
  },
  {
    id: 'iq-sql-4',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP', 'Amazon'],
    question: '4. What is RDBMS?',
    shortAnswer:
      'RDBMS stands for Relational Database Management System (e.g., PostgreSQL, MySQL, SQL Server, Oracle). It stores data in collections of tables related by common fields (keys) and provides relational operators to manipulate data.',
    followUp: 'How does an RDBMS differ from a NoSQL document store like MongoDB?',
  },
  {
    id: 'iq-sql-5',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Amazon', 'Razorpay', 'JP Morgan'],
    question: '5. Why do we use SQL constraints? Which constraints can we use while creating a table?',
    shortAnswer:
      'Constraints enforce rules on table records and abort violating actions. The 5 major constraints (defined in CREATE TABLE or ALTER TABLE) are: NOT NULL, UNIQUE, PRIMARY KEY, FOREIGN KEY, and CHECK.',
    followUp: 'Can you add a constraint to an existing table that already has violating rows?',
  },
  {
    id: 'iq-sql-6',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Amazon', 'Microsoft', 'Razorpay', 'JP Morgan'],
    question: '6. What are the different JOINS used in SQL?',
    shortAnswer:
      'The 4 major joins are: INNER JOIN (returns rows with matching keys in both tables), LEFT OUTER JOIN (all rows from left table + matched right rows), RIGHT OUTER JOIN (all rows from right table + matched left rows), and FULL OUTER JOIN (all rows when there is a match in either table).',
    followUp: 'What happens if a LEFT JOIN has a filter on the right table inside the WHERE clause instead of ON?',
  },
  {
    id: 'iq-sql-7',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP', 'Microsoft'],
    question: '7. What is normalization?',
    shortAnswer:
      'Normalization is the process of minimizing data redundancy and dependency by organizing fields and tables in a database so inserts, updates, and deletes do not cause anomalies.',
    followUp: 'What are insertion, update, and deletion anomalies?',
  },
  {
    id: 'iq-sql-8',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP', 'JP Morgan'],
    question: '8. What are all the different normal forms (1NF, 2NF, 3NF, 4NF)?',
    shortAnswer:
      '1NF: Atomic values, no repeating groups/duplicate columns, unique row identification. 2NF: In 1NF and no partial dependency on a composite primary key. 3NF: In 2NF and no transitive dependency (non-key columns depend only on the primary key). 4NF: In 3NF/BCNF and no multi-valued dependencies.',
    followUp: 'How does BCNF differ from 3NF?',
  },
  {
    id: 'iq-sql-9',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP', 'Amazon'],
    question: '9. What Aggregate Functions are available in SQL?',
    shortAnswer:
      'Aggregate functions compute a single summary value from multiple rows: AVG(), COUNT(), MAX(), MIN(), SUM(), and (in some dialects like Access/older SQL) FIRST() and LAST().',
    followUp: 'How does COUNT(*) differ from COUNT(column_name)?',
  },
  {
    id: 'iq-sql-10',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Microsoft', 'Razorpay', 'Atlassian'],
    question: '10. What is an Index? What are the different types of indexes?',
    shortAnswer:
      'An index is a data structure that speeds up row retrieval at the cost of extra disk space and write overhead. 1) Clustered Index: reorders the physical storage order of the table by key (max 1 per table). 2) Non-Clustered Index: maintains a separate logical lookup structure with pointers to data rows (many per table).',
    followUp: 'Why can a table have only one clustered index?',
  },
  {
    id: 'iq-sql-11',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Razorpay', 'JP Morgan', 'Atlassian'],
    question: '11. What is SQL Injection?',
    shortAnswer:
      'SQL Injection is an attack where malicious SQL payloads (e.g., `\' OR 1=1 --`) are injected into user inputs that are concatenated directly into SQL strings, allowing attackers to bypass auth or dump/modify data. Prevent it using parameterized queries / prepared statements.',
    followUp: 'Why do ORMs or Prepared Statements prevent SQL Injection?',
  },
  {
    id: 'iq-sql-12',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP', 'Amazon'],
    question: '12. What is the difference between "Primary Key" and "Unique Key"?',
    shortAnswer:
      '1) Only one Primary Key per table, vs multiple Unique Keys. 2) Primary Key cannot contain NULL, whereas Unique Key allows NULL (one NULL in SQL Server). 3) Primary Key creates a Clustered Index by default; Unique Key creates a Non-Clustered Index. 4) Primary Key commonly supports Auto Increment.',
    followUp: 'What happens in PostgreSQL/MySQL when you insert multiple NULLs into a UNIQUE column?',
  },
  {
    id: 'iq-sql-13',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '13. What is the ISNULL() / COALESCE() operator?',
    shortAnswer:
      'In SQL Server, `ISNULL(expr, replacement)` checks if `expr` is NULL and replaces it with `replacement`. Standard SQL uses `COALESCE(a, b, ...)` which returns the first non-NULL argument.',
    followUp: 'What is the difference between ISNULL() and COALESCE() in SQL Server?',
  },
  {
    id: 'iq-sql-14',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['TCS Prime', 'JP Morgan'],
    question: '14. What are Magic Tables (INSERTED / DELETED) in SQL Server?',
    shortAnswer:
      'Magic Tables (`INSERTED` and `DELETED`) are temporary in-memory tables automatically created by SQL Server when DML triggers fire. `INSERTED` holds new/updated rows and `DELETED` holds old/deleted rows for auditing or validation inside triggers.',
    followUp: 'Which magic tables are populated during an UPDATE trigger?',
  },
  {
    id: 'iq-sql-15',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '15. What is a Cursor in SQL?',
    shortAnswer:
      'A database Cursor is a control structure that acts as a row-by-row pointer over a query result set, allowing procedural traversal for row-level retrieval, updates, or deletes.',
    followUp: 'Why are set-based SQL operations preferred over Cursors for performance?',
  },
  {
    id: 'iq-sql-16',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime'],
    question: '16. How do you change a Database name in SQL Server?',
    shortAnswer:
      'In SQL Server 2005+, use `ALTER DATABASE old_name MODIFY NAME = new_name;`. (In legacy SQL Server 2000/2005, `EXEC sp_renamedb \'old_name\', \'new_name\'` was used.)',
    followUp: 'What permissions are required to rename a database?',
  },
  {
    id: 'iq-sql-17',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Amazon', 'JP Morgan', 'TCS Prime'],
    question: '17. What is referential integrity?',
    shortAnswer:
      'Referential integrity ensures consistency between related tables: every non-NULL foreign key value in a child table must match an existing primary key (or unique key) value in the parent table.',
    followUp: 'How do ON DELETE CASCADE and ON DELETE SET NULL preserve referential integrity?',
  },
  {
    id: 'iq-sql-18',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['JP Morgan', 'TCS Prime'],
    question: '18. How can exceptions be handled in SQL Server programming?',
    shortAnswer:
      'Exceptions in T-SQL are handled using `BEGIN TRY ... END TRY BEGIN CATCH ... END CATCH` blocks. Errors inside TRY transfer control to CATCH where functions like `ERROR_MESSAGE()` and `ROLLBACK` can run.',
    followUp: 'Why should you check `XACT_STATE()` inside a CATCH block?',
  },
  {
    id: 'iq-sql-19',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Microsoft', 'Atlassian', 'Razorpay'],
    question: '19. What is an Execution Plan? When would you use it and how do you view it?',
    shortAnswer:
      'An execution plan is the roadmap generated by the query optimizer showing how it will access tables/indexes (e.g., Index Seek vs Table Scan, Join algorithms). Use it to diagnose slow queries via `EXPLAIN ANALYZE` (PostgreSQL/MySQL) or "Show Execution Plan" in SQL Server.',
    followUp: 'What is the difference between an Index Scan and an Index Seek?',
  },
  {
    id: 'iq-sql-20',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Amazon', 'Razorpay', 'Atlassian'],
    question: '20. How do you implement 1:1, 1:N, and M:N relationships while designing tables?',
    shortAnswer:
      '1:1: Merge into a single table or use two tables sharing a PK/unique FK. 1:N (One-to-Many): Place the parent\'s Primary Key as a Foreign Key in the child table. M:N (Many-to-Many): Create a junction (bridge) table containing Foreign Keys to both tables forming a composite Primary Key.',
    followUp: 'When would you split a 1:1 relationship into two separate tables?',
  },
  {
    id: 'iq-sql-21',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP', 'Amazon'],
    question: '21. How do you select UNIQUE records from a table using a SQL query?',
    shortAnswer:
      'Use `SELECT DISTINCT col1, col2 FROM Employee;` or `SELECT col1, col2 FROM Employee GROUP BY col1, col2;`.',
    followUp: 'When does GROUP BY perform differently from DISTINCT?',
  },
  {
    id: 'iq-sql-22',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'JP Morgan', 'Razorpay'],
    question: '22. How do you delete DUPLICATE records from a table using a SQL query?',
    shortAnswer:
      'Use `ROW_NUMBER() OVER (PARTITION BY col1, col2 ORDER BY id)` inside a CTE and delete rows where `rn > 1`. In Oracle: `DELETE FROM employee WHERE ROWID IN (SELECT ROWID FROM (SELECT ROWID, ROW_NUMBER() OVER (PARTITION BY employee_id, name, salary ORDER BY employee_id) rn FROM employee) WHERE rn > 1);`.',
    followUp: 'How would you deduplicate a table that has no primary key or ROWID?',
  },
  {
    id: 'iq-sql-23',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '23. How do you read the TOP 5 records from a table using SQL?',
    shortAnswer:
      'In PostgreSQL/MySQL: `SELECT * FROM Departments LIMIT 5;`. In SQL Server: `SELECT TOP 5 * FROM Departments;`. In Oracle: `SELECT * FROM Departments WHERE ROWNUM <= 5;` (or `FETCH FIRST 5 ROWS ONLY`).',
    followUp: 'Why must ORDER BY be paired with LIMIT/TOP for deterministic results?',
  },
  {
    id: 'iq-sql-24',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '24. How do you read the LAST 5 records from a table using SQL?',
    shortAnswer:
      'Sort descending with `ORDER BY id DESC LIMIT 5` (and wrap in an outer query to restore ascending order), or in Oracle use `MINUS`: `SELECT * FROM Departments MINUS SELECT * FROM Departments WHERE ROWNUM <= (SELECT COUNT(*) - 5 FROM Departments);`.',
    followUp: 'What happens if the table has fewer than 5 rows in the Oracle COUNT(*) - 5 query?',
  },
  {
    id: 'iq-sql-25',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Microsoft', 'TCS Prime', 'JP Morgan'],
    question: '25. How do you find the employee with the second MAX salary without analytic functions?',
    shortAnswer:
      'Eliminate the max salary first: `SELECT MAX(salary) FROM Employees WHERE salary NOT IN (SELECT MAX(salary) FROM Employees);`, then join back on `salary` to get the full employee row.',
    followUp: 'What happens if two employees tie for the second highest salary?',
  },
  {
    id: 'iq-sql-26',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Microsoft', 'Razorpay'],
    question: '26. How do you find the employee with the 3rd MAX salary without Analytic Functions?',
    shortAnswer:
      'Take the top 2 distinct salaries ordered descending (`LIMIT 2` / `ROWNUM < 3`), then find `MAX(salary)` not in those top 2, and join back to `Employees` to fetch the full record.',
    followUp: 'How would you write this cleanly using `DENSE_RANK()` instead?',
  },
  {
    id: 'iq-sql-27',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '27. What is a Trigger?',
    shortAnswer:
      'A Trigger is a stored SQL program that automatically executes in response to a specific table event (INSERT, UPDATE, or DELETE — BEFORE or AFTER).',
    followUp: 'What are the downsides of overusing triggers in production?',
  },
  {
    id: 'iq-sql-28',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '28. What is a CHECK Constraint?',
    shortAnswer:
      'A CHECK constraint enforces domain integrity by restricting the values or range allowed in a column (e.g., `CHECK (salary > 0)`).',
    followUp: 'Can a CHECK constraint reference columns from another table?',
  },
  {
    id: 'iq-sql-29',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Infosys SP', 'TCS Prime'],
    question: '29. What is Database White Box Testing?',
    shortAnswer:
      'Database White Box Testing validates internal database structure: ACID properties, triggers, logical views, stored procedures, decision/condition/statement coverage, schema design, and referential integrity rules.',
    followUp: 'How does it differ from Database Black Box Testing?',
  },
  {
    id: 'iq-sql-30',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['TCS Prime'],
    question: '30. What are Nested Triggers?',
    shortAnswer:
      'Nested triggers occur when a trigger executes a DML statement (INSERT, UPDATE, DELETE) that fires another trigger on the same or another table. SQL Server allows up to 32 levels of nesting.',
    followUp: 'How do you prevent infinite recursion in nested triggers?',
  },
  {
    id: 'iq-sql-31',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Atlassian', 'Razorpay'],
    question: '31. Given `sessions(user_id, session_id, date)` and `users(user_id, email, date)`, get active user count of daily cohorts.',
    shortAnswer:
      'Inner join `sessions` and `users` on `user_id` AND `sessions.date = users.date` to isolate users active on their join date, then `SELECT date, COUNT(DISTINCT user_id) AS active_user_count GROUP BY 1 ORDER BY 1 ASC`.',
    followUp: 'How would you extend this to Day-1 and Day-7 cohort retention?',
  },
  {
    id: 'iq-sql-32',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Razorpay'],
    question: '32. Given `user_transactions(transaction_id, product_id, user_id, spend, transaction_date)`, find customers whose earliest purchase was at least $50.',
    shortAnswer:
      'Use `RANK() OVER (PARTITION BY user_id ORDER BY transaction_date ASC) AS rnk` in a CTE, then filter `WHERE rnk = 1 AND spend >= 50.00`.',
    followUp: 'Should you use `RANK()` or `ROW_NUMBER()` if a user has two transactions at the exact same timestamp?',
  },
  {
    id: 'iq-sql-33',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'JP Morgan'],
    question: '33. Given `user_transactions`, get the number of users and total products bought per latest transaction date (bucketing each user into their latest date).',
    shortAnswer:
      'First CTE groups by `user_id` to compute `COUNT(DISTINCT product_id) AS num_products` and `MAX(transaction_date::DATE) AS curr_date`. Outer query groups by `curr_date` with `COUNT(user_id)` and `SUM(num_products)`.',
    followUp: 'Why cast `transaction_date` to `DATE` before grouping?',
  },
  {
    id: 'iq-sql-34',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Atlassian', 'Amazon'],
    question: '34. Given `activities(activity_id, user_id, type, time_spent)` and `age_breakdown(user_id, age_bucket)`, compute percentage of time spent sending vs opening snaps per age bucket.',
    shortAnswer:
      'Join `activities` with `age_breakdown` on `user_id`, sum `time_spent` conditionally for `type = \'send\'` and `type = \'open\'` per `age_bucket`, and divide each by `(send_time + open_time)`.',
    followUp: 'How do you guard against division by zero if a bucket has 0 total time?',
  },
  {
    id: 'iq-sql-35',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Razorpay'],
    question: '35. Given `reviews(business_id, rating, ...)`, find the count and percentage of top-rated businesses (whose reviews are ONLY 4 or 5 stars).',
    shortAnswer:
      'In a CTE, group by `business_id` with `HAVING SUM(CASE WHEN rating >= 4 THEN 1 ELSE 0 END) = COUNT(*)`. Then LEFT JOIN back to `reviews` to compute `COUNT(DISTINCT t.business_id)` and `COUNT(DISTINCT t.business_id) * 1.0 / COUNT(DISTINCT r.business_id)`.',
    followUp: 'Why use `1.0 * ...` before dividing integers in SQL?',
  },
  {
    id: 'iq-sql-36',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP', 'JP Morgan'],
    question: '36. What is an SQL View?',
    shortAnswer:
      'A View is a virtual table whose rows come from a stored SQL query over one or more base tables. It stores no data itself (except Materialized Views) and simplifies complex queries or restricts column/row access.',
    followUp: 'What is the difference between a regular View and a Materialized View?',
  },
  {
    id: 'iq-sql-37',
    topic: 'SQL',
    difficulty: 'Hard',
    companies: ['Amazon', 'Microsoft', 'Atlassian'],
    question: '37. What does `SELECT * FROM runners WHERE id NOT IN (SELECT winner_id FROM races)` return if `winner_id` contains a NULL?',
    shortAnswer:
      'It returns an EMPTY set! In SQL three-valued logic, `id NOT IN (2, 3, NULL)` evaluates to `id != 2 AND id != 3 AND id != NULL`, and `id != NULL` is `UNKNOWN`, so the WHERE clause never evaluates to TRUE. Fix: add `WHERE winner_id IS NOT NULL` or use `NOT EXISTS`.',
    followUp: 'Why does `NOT EXISTS` handle NULLs safely while `NOT IN` does not?',
  },
  {
    id: 'iq-sql-38',
    topic: 'SQL',
    difficulty: 'Hard',
    companies: ['Microsoft', 'JP Morgan'],
    question: '38. Given `UPDATE docs SET doctext=pageseq FROM docs INNER JOIN envelope ON envelope.id=docs.idnum WHERE EXISTS (SELECT 1 FROM dbo.docs WHERE id=envelope.id)`, what happens?',
    shortAnswer:
      'Because `id` is NOT a column of `dbo.docs` (its column is `idnum`), `WHERE id = envelope.id` resolves `id` to the outer `envelope.id` (self-comparison, always true!). Thus matching non-NULL rows `(1, 5)` and `(2, 6)` get `doctext` updated, while `idnum = NULL` is skipped by the INNER JOIN.',
    followUp: 'How can you prevent accidental outer-table column resolution bugs in correlated subqueries?',
  },
  {
    id: 'iq-sql-39',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '39. If `Emp` has 10 rows and `Dept` has 5 rows, how many rows does `SELECT * FROM Emp, Dept` return?',
    shortAnswer:
      '50 rows (10 x 5). Omitting a join condition produces a Cartesian product (CROSS JOIN) pairing every row of `Emp` with every row of `Dept`.',
    followUp: 'When is a CROSS JOIN actually useful in real queries?',
  },
  {
    id: 'iq-sql-40',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '40. What does `SELECT cid FROM ENROLLED WHERE grade = \'C\'` return?',
    shortAnswer:
      'It extracts all `cid` (course ID) values (including duplicates if multiple students got a C in the same course) where the student received grade `\'C\'`.',
    followUp: 'How would you modify it to return unique course IDs?',
  },
  {
    id: 'iq-sql-41',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime'],
    question: '41. What does `SELECT student.name, enrolled.grade FROM student, enrolled WHERE student.sid = enrolled.sid AND enrolled.cid = \'15-415\' AND enrolled.grade IN (\'A\', \'B\')` return?',
    shortAnswer:
      'It inner-joins `student` and `enrolled` on `sid`, then returns the name and grade of students who took course `15-415` and earned an `A` or `B` (0 rows for the sample data where 15-415 only had grade C).',
    followUp: 'Why is explicit `INNER JOIN ... ON` syntax preferred over comma-separated joins?',
  },
  {
    id: 'iq-sql-42',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Infosys SP'],
    question: '42. Which query finds all unique students who have taken more than one course from `enrolled(sid, cid, grade)`?',
    shortAnswer:
      '`SELECT DISTINCT e1.sid FROM enrolled e1, enrolled e2 WHERE e1.sid = e2.sid AND e1.cid != e2.cid;` (or more cleanly: `SELECT sid FROM enrolled GROUP BY sid HAVING COUNT(DISTINCT cid) > 1;`).',
    followUp: 'Which approach is faster on large tables: self-join or GROUP BY + HAVING?',
  },
  {
    id: 'iq-sql-43',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'JP Morgan'],
    question: '43. Given a self-referencing table `(A, C)` where `C` is a foreign key to `A` with `ON DELETE CASCADE`, which rows cascade-delete when `(2, 4)` is deleted?',
    shortAnswer:
      'Deleting `A = 2` cascades to all rows where `C = 2`, deleting `(5, 2)` and `(7, 2)`. Deleting `A = 5` and `A = 7` then cascades to rows where `C = 5` or `C = 7`, deleting `(9, 5)`.',
    followUp: 'What happens if a cascade chain forms a cycle?',
  },
  {
    id: 'iq-sql-44',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Microsoft'],
    question: '44. What is the output of `SELECT COUNT(*) FROM ((SELECT Borrower, Bank_Manager FROM Loan_Records) AS S NATURAL JOIN (SELECT Bank_Manager, Loan_Amount FROM Loan_Records) AS T)`?',
    shortAnswer:
      '5! `Bank_Manager = \'Sunderajan\'` appears twice in S (Ramesh, Mahesh) and twice in T (10000, 7000), producing 2 x 2 = 4 rows, plus 1 row for `Ramgopal` (Suresh, 5000) = 5 total rows (a classic lossy decomposition join trap).',
    followUp: 'Why did decomposing `Loan_Records` on `Bank_Manager` create spurious tuples?',
  },
  {
    id: 'iq-sql-45',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '45. What is the output of `SELECT Company, AVG(Salary) FROM AV1 HAVING AVG(Salary) > 1200 GROUP BY Company WHERE Salary > 1000`?',
    shortAnswer:
      'Syntax error! In SQL, `WHERE` must precede `GROUP BY`, and `HAVING` must follow `GROUP BY` (logical execution order: `FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY`).',
    followUp: 'Can `HAVING` be used without `GROUP BY`?',
  },
  {
    id: 'iq-sql-46',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Amazon', 'TCS Prime', 'Infosys SP', 'JP Morgan'],
    question: '46. Write an SQL query to find the second highest salary of an Employee.',
    shortAnswer:
      '`SELECT MAX(Salary) FROM Employee WHERE Salary NOT IN (SELECT MAX(Salary) FROM Employee);` (or using `DENSE_RANK() OVER (ORDER BY Salary DESC)` where `rnk = 2`).',
    followUp: 'What does `SELECT DISTINCT Salary FROM Employee ORDER BY Salary DESC LIMIT 1 OFFSET 1` return if all salaries are equal?',
  },
  {
    id: 'iq-sql-47',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Amazon', 'Razorpay', 'JP Morgan'],
    question: '47. Write an SQL query to find the Max Salary from each department (including departments with no employees).',
    shortAnswer:
      'By DeptID: `SELECT DeptID, MAX(Salary) FROM Employee GROUP BY DeptID;`. With Department Name including empty departments: `SELECT d.DeptName, MAX(e.Salary) FROM Employee e RIGHT JOIN Department d ON e.DeptId = d.DeptID GROUP BY d.DeptName;`.',
    followUp: 'What will `MAX(e.Salary)` return for a department with zero employees?',
  },
  {
    id: 'iq-sql-48',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime'],
    question: '48. Write an SQL query to display the current date/timestamp.',
    shortAnswer:
      'In SQL Server: `SELECT GETDATE();`. In PostgreSQL/MySQL: `SELECT NOW();` or `SELECT CURRENT_TIMESTAMP;`.',
    followUp: 'How do you get only the date without the time component?',
  },
  {
    id: 'iq-sql-49',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '49. Write an SQL query to print distinct employee names whose DOB is between 01/01/1960 and 31/12/1975.',
    shortAnswer:
      '`SELECT DISTINCT EmpName FROM Employees WHERE DOB BETWEEN \'1960-01-01\' AND \'1975-12-31\';`',
    followUp: 'Is `BETWEEN` inclusive or exclusive of the boundary dates?',
  },
  {
    id: 'iq-sql-50',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime'],
    question: '50. Write an SQL query to find employees whose salary is equal to or greater than 10000.',
    shortAnswer:
      '`SELECT EmpName FROM Employees WHERE Salary >= 10000;`',
    followUp: 'How would you also sort them from highest to lowest salary?',
  },
  {
    id: 'iq-sql-51',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['TCS Prime', 'Infosys SP', 'Amazon'],
    question: '51. Write an SQL query to find and delete duplicate rows using `ROWID` / `empno`.',
    shortAnswer:
      'Find latest per group: `SELECT * FROM emp a WHERE rowid = (SELECT MAX(rowid) FROM emp b WHERE a.empno = b.empno);`. Delete duplicates keeping one: `DELETE FROM emp a WHERE rowid != (SELECT MAX(rowid) FROM emp b WHERE a.empno = b.empno);`.',
    followUp: 'How do you do this in MySQL or PostgreSQL where `ROWID` does not exist?',
  },
  {
    id: 'iq-sql-52',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Amazon', 'Microsoft', 'JP Morgan'],
    question: '52. How do you find all employees and their managers (including employees without a manager)?',
    shortAnswer:
      'Use a Self Join: `SELECT e.name, m.name AS manager_name FROM Employee e LEFT JOIN Employee m ON e.mgr_id = m.emp_id;`. Using `LEFT JOIN` ensures top-level employees with `mgr_id IS NULL` are still included.',
    followUp: 'How would you find employees who ARE managers themselves?',
  },
  {
    id: 'iq-sql-53',
    topic: 'SQL',
    difficulty: 'Hard',
    companies: ['Amazon', 'Atlassian', 'Razorpay'],
    question: '53. Given `Trips` and `Users`, find the daily cancellation rate of requests by unbanned users between 2013-10-01 and 2013-10-03.',
    shortAnswer:
      'Join `Trips` to `Users` twice (for `Client_Id` and `Driver_Id`) filtering `Banned = \'No\'` and `Request_at BETWEEN \'2013-10-01\' AND \'2013-10-03\'`, then group by `Request_at` and compute `ROUND(SUM(CASE WHEN Status != \'completed\' THEN 1.0 ELSE 0 END) / COUNT(*), 2)`.',
    followUp: 'Why must you check `Banned = \'No\'` for BOTH the client and the driver?',
  },
  {
    id: 'iq-sql-54',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Amazon', 'TCS Prime', 'Infosys SP'],
    question: '54. Write a SQL query to find all duplicate emails in a table named `Person`.',
    shortAnswer:
      '`SELECT Email FROM Person GROUP BY Email HAVING COUNT(*) > 1;`',
    followUp: 'How would you handle case-insensitive duplicate emails like `A@b.com` and `a@b.com`?',
  },
  {
    id: 'iq-sql-55',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Microsoft'],
    question: '55. Given a `Weather(Id, RecordDate, Temperature)` table, find all date IDs with higher temperature than yesterday.',
    shortAnswer:
      'Self-join `Weather` where the dates differ by 1 day: `SELECT w1.Id FROM Weather w1 INNER JOIN Weather w2 ON DATEDIFF(w1.RecordDate, w2.RecordDate) = 1 WHERE w1.Temperature > w2.Temperature;` (or use `LAG()` carefully with date-gap check).',
    followUp: 'Why can `LAG(Temperature) OVER (ORDER BY RecordDate)` give wrong answers if a date is missing?',
  },
  {
    id: 'iq-sql-56',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Amazon', 'JP Morgan', 'TCS Prime'],
    question: '56. Given `Employee(Id, Name, Salary, ManagerId)`, find employees who earn more than their managers.',
    shortAnswer:
      '`SELECT e1.Name AS Employee FROM Employee e1 INNER JOIN Employee e2 ON e1.ManagerId = e2.Id WHERE e1.Salary > e2.Salary;`',
    followUp: 'Does `INNER JOIN` automatically exclude employees with `ManagerId IS NULL`?',
  },
  {
    id: 'iq-sql-57',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Microsoft', 'Razorpay'],
    question: '57. Given `Employee` and `Department`, find employees who have the highest salary in each department.',
    shortAnswer:
      'Use `DENSE_RANK() OVER (PARTITION BY DepartmentId ORDER BY Salary DESC) AS rnk` and filter `rnk = 1`, joining with `Department` on `DepartmentId = Department.Id`.',
    followUp: 'Why is `DENSE_RANK()` better than `ROW_NUMBER()` here?',
  },
  {
    id: 'iq-sql-58',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '58. Write an SQL query on `cinema(id, movie, description, rating)` to output odd-ID movies where description is not `\'boring\'`, ordered by rating descending.',
    shortAnswer:
      '`SELECT * FROM cinema WHERE id % 2 = 1 AND description != \'boring\' ORDER BY rating DESC;`',
    followUp: 'How do you check odd IDs in Oracle where `%` is `MOD(id, 2)`?',
  },
  {
    id: 'iq-sql-59',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Microsoft', 'Atlassian'],
    question: '59. Write an SQL query/function `getNthHighestSalary(N)` to get the Nth highest distinct salary from `Employee`.',
    shortAnswer:
      'Use `DENSE_RANK() OVER (ORDER BY Salary DESC)` or `SELECT DISTINCT Salary FROM Employee ORDER BY Salary DESC LIMIT 1 OFFSET M` (where `M = N - 1`), returning `NULL` if fewer than N distinct salaries exist.',
    followUp: 'Why must `M = N - 1` be computed before `OFFSET` in MySQL stored functions?',
  },
  {
    id: 'iq-sql-60',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '60. What is an Identity (AutoNumber) column?',
    shortAnswer:
      'An Identity column (e.g., `IDENTITY(1,1)` in SQL Server, `AUTO_INCREMENT` in MySQL, `SERIAL` in PostgreSQL) automatically generates sequential numeric values for new rows.',
    followUp: 'How does an Identity column differ from a UUID/GUID primary key?',
  },
  {
    id: 'iq-sql-61',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Microsoft', 'Razorpay'],
    question: '61. Why are database indexes used and what is their trade-off?',
    shortAnswer:
      'Indexes speed up `SELECT` / `WHERE` / `JOIN` lookups (e.g., via B+ Tree search instead of full table scans) at the cost of extra disk storage and slightly slower `INSERT`, `UPDATE`, and `DELETE` operations since indexes must stay updated.',
    followUp: 'When would you avoid adding an index on a column?',
  },
  {
    id: 'iq-sql-62',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'JP Morgan'],
    question: '62. What is a Composite Primary Key?',
    shortAnswer:
      'A Composite Primary Key is a primary key formed by combining two or more columns whose values together uniquely identify every row in a table (commonly used in M:N junction tables).',
    followUp: 'How does column order in a composite primary key affect index lookups?',
  },
  {
    id: 'iq-sql-63',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime'],
    question: '63. What are user-defined datatypes and when should you use them?',
    shortAnswer:
      'User-defined datatypes (e.g., `CREATE TYPE` in SQL Server/PostgreSQL) wrap base types with a descriptive domain name and consistent length/constraints (like `Flight_num_type VARCHAR(8)`) across multiple tables.',
    followUp: 'What is the advantage of a domain type over repeating `VARCHAR(8)`?',
  },
  {
    id: 'iq-sql-64',
    topic: 'SQL',
    difficulty: 'Hard',
    companies: ['Razorpay', 'JP Morgan', 'Atlassian', 'Amazon'],
    question: '64. Explain the 4 SQL Transaction Isolation Levels.',
    shortAnswer:
      'In ascending order of strictness: 1) Read Uncommitted (allows dirty reads), 2) Read Committed (prevents dirty reads; default in PostgreSQL/SQL Server), 3) Repeatable Read (prevents non-repeatable reads; default in MySQL InnoDB), 4) Serializable (prevents phantom reads, full isolation).',
    followUp: 'What is a Phantom Read and how does Repeatable Read in PostgreSQL/MySQL handle it?',
  },
  {
    id: 'iq-sql-65',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Microsoft', 'JP Morgan'],
    question: '65. Explain Active/Active vs Active/Passive database cluster configurations.',
    shortAnswer:
      'In Active/Passive, one primary node handles all traffic while a standby node stays ready for failover. In Active/Active, multiple nodes actively serve requests simultaneously with load balancing and replication/shared storage.',
    followUp: 'What challenges arise with Active/Active writes (split-brain / conflict resolution)?',
  },
  {
    id: 'iq-sql-66',
    topic: 'SQL',
    difficulty: 'Hard',
    companies: ['Microsoft', 'Razorpay'],
    question: '66. What is Lock Escalation?',
    shortAnswer:
      'Lock escalation is the process where a database (like SQL Server) converts many fine-grained locks (row or page locks) into fewer coarse-grained table locks to save memory when lock count crosses a threshold.',
    followUp: 'How can lock escalation hurt concurrency, and how do you mitigate it?',
  },
  {
    id: 'iq-sql-67',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Microsoft', 'TCS Prime'],
    question: '67. What is a table called if it has neither a Clustered nor a Non-Clustered Index, and what is it used for?',
    shortAnswer:
      'It is called a Heap (unindexed table). Pages are not linked in sorted order. Heaps are useful for fast bulk inserts (often dropping indexes before bulk load and recreating them afterward).',
    followUp: 'Why can deleting from a Heap cause forwarded records or fragmentation?',
  },
  {
    id: 'iq-sql-68',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '68. What are Scheduled Jobs / Tasks in SQL Server?',
    shortAnswer:
      'Scheduled jobs (e.g., SQL Server Agent jobs) automate recurring database maintenance tasks—such as backups, index rebuilds, or ETL cube processing—during off-peak hours with multi-step error handling.',
    followUp: 'How would you schedule recurring jobs in PostgreSQL (e.g., `pg_cron`)?',
  },
  {
    id: 'iq-sql-69',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['TCS Prime'],
    question: '69. How do you capture both `@@ERROR` and `@@ROWCOUNT` at the same time in SQL Server?',
    shortAnswer:
      'Both system functions reset after every statement, so capture them in a single `SELECT` statement immediately after the DML query: `SELECT @RC = @@ROWCOUNT, @ER = @@ERROR;`.',
    followUp: 'Why is `TRY...CATCH` generally preferred over checking `@@ERROR` in modern T-SQL?',
  },
  {
    id: 'iq-sql-70',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '70. How does a CHECK constraint enforce domain integrity?',
    shortAnswer:
      'A CHECK constraint evaluates a boolean predicate on every INSERT or UPDATE (e.g., `CHECK (age >= 18)`) and rejects any row that evaluates to FALSE.',
    followUp: 'What happens if a CHECK constraint evaluates to UNKNOWN (NULL)?',
  },
  {
    id: 'iq-sql-71',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Atlassian'],
    question: '71. Given `users(user_id, action, date)` with actions `start`, `cancel`, `publish`, return publication and cancellation rate per user.',
    shortAnswer:
      'Group by `user_id` and compute `starts = SUM(CASE WHEN action = \'start\' THEN 1 ELSE 0 END)`, `cancels`, and `publishes`, then return `1.0 * publishes / starts AS publish_rate` and `1.0 * cancels / starts AS cancel_rate`.',
    followUp: 'How do you handle a user with 0 `start` actions using `NULLIF(starts, 0)`?',
  },
  {
    id: 'iq-sql-72',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Razorpay', 'JP Morgan', 'Amazon'],
    question: '72. Given `transactions(sender, receiver, amount, transaction_date)`, return net worth change per user ordered descending.',
    shortAnswer:
      'Compute `debits` (`GROUP BY sender`) and `credits` (`GROUP BY receiver`), then `FULL OUTER JOIN` on `sender = receiver` and select `COALESCE(sender, receiver) AS user, COALESCE(credited, 0) - COALESCE(debited, 0) AS net_change ORDER BY 2 DESC`.',
    followUp: 'How can you solve this with `UNION ALL` instead of `FULL OUTER JOIN`?',
  },
  {
    id: 'iq-sql-73',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Atlassian'],
    question: '73. Given `items(date, item)`, return the most frequent item ordered on each date (including ties).',
    shortAnswer:
      'First CTE counts `(date, item)` pairs. Second CTE applies `RANK() OVER (PARTITION BY date ORDER BY item_count DESC) AS date_rank`. Outer query filters `WHERE date_rank = 1`.',
    followUp: 'Why must you use `RANK()` (or `DENSE_RANK()`) instead of `ROW_NUMBER()` here?',
  },
  {
    id: 'iq-sql-74',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Razorpay'],
    question: '74. Given `users(user_id, action, action_date)`, return days elapsed between each user\'s latest and second-to-latest action.',
    shortAnswer:
      'Use `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY action_date DESC) AS rn`, then LEFT JOIN `rn = 1` with `rn = 2` on `user_id` and compute `l1.action_date - l2.action_date AS days_elapsed` (gives NULL if only 1 action).',
    followUp: 'How could you write this more concisely using `LAG(action_date)`?',
  },
  {
    id: 'iq-sql-75',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Atlassian'],
    question: '75. A super user has >= 2 transactions. Given `users(user_id, product_id, transaction_date)`, return each user\'s superuser date (or NULL) ordered oldest first.',
    shortAnswer:
      'Rank transactions per user with `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY transaction_date ASC) AS tx_num`, filter `tx_num = 2`, and LEFT JOIN from `SELECT DISTINCT user_id FROM users` ordered by `superuser_date`.',
    followUp: 'How do you ensure `NULL` dates sort last (`ORDER BY superuser_date NULLS LAST`)?',
  },
  {
    id: 'iq-sql-76',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '76. What is the SELECT statement?',
    shortAnswer:
      'The `SELECT` statement retrieves data from one or more database tables and returns it as a result set (e.g., `SELECT * FROM students;`).',
    followUp: 'Why is `SELECT *` discouraged in production application queries?',
  },
  {
    id: 'iq-sql-77',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '77. What is an Alias in SQL?',
    shortAnswer:
      'An Alias (correlation name) is a temporary name assigned to a table or column for the duration of a query using the `AS` keyword (e.g., `SELECT emp_name AS "Employee" FROM employee A`).',
    followUp: 'Can you reference a column alias defined in `SELECT` inside the `WHERE` clause?',
  },
  {
    id: 'iq-sql-78',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['Amazon', 'Atlassian', 'Microsoft'],
    question: '78. What is Denormalization?',
    shortAnswer:
      'Denormalization is the intentional introduction of controlled redundancy into a normalized schema to improve read/query performance by avoiding expensive multi-table joins.',
    followUp: 'What is the main write-side risk of denormalizing data?',
  },
  {
    id: 'iq-sql-79',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP', 'Amazon'],
    question: '79. What is the difference between DROP and TRUNCATE statements?',
    shortAnswer:
      '`DROP TABLE` permanently removes the table data, structure, constraints, indexes, and privileges. `TRUNCATE TABLE` removes all rows and frees data pages while keeping the table schema, columns, and constraints intact.',
    followUp: 'Can you TRUNCATE a table that is referenced by a Foreign Key constraint?',
  },
  {
    id: 'iq-sql-80',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP', 'Amazon'],
    question: '80. What is the difference between DELETE and TRUNCATE statements?',
    shortAnswer:
      '`DELETE` is DML: removes rows one by one (supports `WHERE`), logs each row deletion, can be rolled back, and does not immediately free table space. `TRUNCATE` is DDL: removes all rows at once without `WHERE`, deallocates pages, and resets identity.',
    followUp: 'Does `TRUNCATE` fire `ON DELETE` triggers?',
  },
  {
    id: 'iq-sql-81',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'JP Morgan'],
    question: '81. What do you mean by Data Integrity?',
    shortAnswer:
      'Data Integrity refers to the accuracy, completeness, and consistency of data stored in a database, enforced through entity, domain, and referential integrity constraints.',
    followUp: 'What are the 3 main types of data integrity in RDBMS?',
  },
  {
    id: 'iq-sql-82',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '82. How can you fetch the first 5 characters of a string in SQL?',
    shortAnswer:
      'Use `SUBSTRING(StudentName, 1, 5)` (or `LEFT(StudentName, 5)` / `SUBSTR(StudentName, 1, 5)` depending on dialect).',
    followUp: 'What does `SUBSTRING` return if the string has fewer than 5 characters?',
  },
  {
    id: 'iq-sql-83',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '83. What is a Stored Procedure?',
    shortAnswer:
      'A Stored Procedure is a precompiled, named collection of SQL statements saved in the database that can accept parameters and be executed repeatedly for modularity, security, and performance.',
    followUp: 'How does a Stored Procedure differ from a User-Defined Function (UDF)?',
  },
  {
    id: 'iq-sql-84',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Microsoft', 'TCS Prime'],
    question: '84. What do you mean by Collation?',
    shortAnswer:
      'Collation is a set of rules that determines how character strings are sorted and compared—including case-sensitivity (`CI`/`CS`), accent-sensitivity (`AI`/`AS`), and character encoding.',
    followUp: 'Why can joining two columns with different collations cause an error?',
  },
  {
    id: 'iq-sql-85',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Amazon', 'Infosys SP'],
    question: '85. What is a Data Warehouse?',
    shortAnswer:
      'A Data Warehouse is a central repository of integrated, transformed historical data collected from multiple operational sources for analytics, reporting, and data mining (with subject-specific subsets called Data Marts).',
    followUp: 'How does an ETL pipeline feed a Data Warehouse?',
  },
  {
    id: 'iq-sql-86',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '86. What is a Primary Key?',
    shortAnswer:
      'A Primary Key uniquely identifies every record in a table. It enforces `UNIQUE` + `NOT NULL`, and a table can have only one Primary Key (single or composite columns).',
    followUp: 'What is a Surrogate Key vs a Natural Key?',
  },
  {
    id: 'iq-sql-87',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '87. What is a Unique Key?',
    shortAnswer:
      'A Unique Key ensures all non-NULL values in a column (or column set) are distinct, preventing duplicates while allowing NULL.',
    followUp: 'Can a Foreign Key reference a Unique Key instead of a Primary Key?',
  },
  {
    id: 'iq-sql-88',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '88. Summarize the key differences between Primary Key and Unique Key.',
    shortAnswer:
      'Primary Key: max 1 per table, no NULLs allowed, clustered index by default. Unique Key: multiple allowed per table, allows NULL, non-clustered index by default.',
    followUp: 'How many NULLs are allowed in a Unique column in PostgreSQL vs SQL Server?',
  },
  {
    id: 'iq-sql-89',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '89. What is a Foreign Key?',
    shortAnswer:
      'A Foreign Key is a column (or set of columns) in one table that references the Primary Key (or Unique Key) of another table to link them and enforce referential integrity.',
    followUp: 'Are Foreign Key columns automatically indexed in PostgreSQL/MySQL?',
  },
  {
    id: 'iq-sql-90',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '90. What are Entities and Relationships?',
    shortAnswer:
      'An Entity is a real-world object or concept (e.g., Student, Course) stored as a table. A Relationship is the logical association between entities (1:1, 1:N, M:N) implemented via keys.',
    followUp: 'What is a Weak Entity in an ER diagram?',
  },
  {
    id: 'iq-sql-91',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Razorpay', 'JP Morgan', 'Amazon', 'TCS Prime'],
    question: '91. What are ACID properties in a database?',
    shortAnswer:
      'Atomicity (all-or-nothing), Consistency (valid state transitions preserving constraints), Isolation (concurrent transactions do not interfere), and Durability (committed changes survive crashes/power loss via WAL/redo logs).',
    followUp: 'How does Write-Ahead Logging (WAL) guarantee Atomicity and Durability?',
  },
  {
    id: 'iq-sql-92',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime'],
    question: '92. What does the `STUFF()` function do in SQL Server?',
    shortAnswer:
      '`STUFF(String1, Position, Length, String2)` deletes `Length` characters from `String1` starting at `Position` and inserts `String2` at that position.',
    followUp: 'How was `STUFF(... FOR XML PATH(\'\'))` historically used before `STRING_AGG()`?',
  },
  {
    id: 'iq-sql-93',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '93. Give an example of why Stored Procedures are used for modular programming.',
    shortAnswer:
      'A Stored Procedure encapsulates multi-step business logic (e.g., transferring funds between accounts) once in the DB, allowing apps to call `EXEC TransferFunds @from, @to, @amt` with cached execution plans.',
    followUp: 'What are the pros and cons of putting business logic in Stored Procedures vs application code?',
  },
  {
    id: 'iq-sql-94',
    topic: 'SQL',
    difficulty: 'Hard',
    companies: ['Amazon', 'Atlassian', 'Razorpay'],
    question: '94. Given `users(user_id, action_date, action)` with `Join` and `Access`, compute user retention rate by `day_no` since joining.',
    shortAnswer:
      'Extract each user\'s `join_date`, generate all dates in range (`generate_series`), cross join users x dates filtering `date >= join_date`, left join `users` on `(user_id, date)`, then group by `day_no = date - join_date` and compute `ROUND(1.0 * COUNT(DISTINCT active_user_id) / COUNT(*), 2)`.',
    followUp: 'Why must you filter out dates before a user\'s `join_date`?',
  },
  {
    id: 'iq-sql-95',
    topic: 'SQL',
    difficulty: 'Hard',
    companies: ['Amazon', 'Atlassian', 'Razorpay'],
    question: '95. Given `trips` and `users`, find the cancellation rate in the first 2 days of October excluding banned riders/drivers.',
    shortAnswer:
      '`SELECT request_date, ROUND(1 - 1.0 * SUM(CASE WHEN status = \'completed\' THEN 1 ELSE 0 END) / COUNT(*), 2) AS cancel_rate FROM trips WHERE rider_id NOT IN (SELECT user_id FROM users WHERE banned = \'yes\') AND driver_id NOT IN (SELECT user_id FROM users WHERE banned = \'yes\') GROUP BY request_date HAVING EXTRACT(DAY FROM request_date) <= 2;`',
    followUp: 'Why is filtering `request_date` in `WHERE` faster than filtering in `HAVING`?',
  },
  {
    id: 'iq-sql-96',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Amazon', 'JP Morgan', 'TCS Prime'],
    question: '96. Explain the difference between OLTP and OLAP.',
    shortAnswer:
      'OLTP (Online Transaction Processing) handles high-frequency, short, atomic read/write transactions (normalized schemas, fast point lookups, e.g., banking/e-commerce). OLAP (Online Analytical Processing) handles low-frequency, complex analytical queries over historical data (denormalized star/snowflake schemas, e.g., BI/data mining).',
    followUp: 'Why are columnar databases (like Redshift/ClickHouse) preferred for OLAP?',
  },
  {
    id: 'iq-sql-97',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['Amazon', 'TCS Prime', 'Infosys SP'],
    question: '97. What do you understand by Self Join?',
    shortAnswer:
      'A Self Join joins a table with itself using two different table aliases (e.g., `Employee e` and `Employee m`) to compare rows within the same table, such as employee-manager hierarchies.',
    followUp: 'Can a Self Join use `LEFT JOIN` as well as `INNER JOIN`?',
  },
  {
    id: 'iq-sql-98',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP', 'Amazon'],
    question: '98. What is the difference between `UNION` and `UNION ALL` operators?',
    shortAnswer:
      'Both combine result sets of two `SELECT` queries with matching column counts and compatible types. `UNION` removes duplicate rows (requires sorting/hashing), while `UNION ALL` keeps all rows including duplicates and is faster.',
    followUp: 'When should you always prefer `UNION ALL` over `UNION`?',
  },
  {
    id: 'iq-sql-99',
    topic: 'SQL',
    difficulty: 'Medium',
    companies: ['TCS Prime', 'Infosys SP'],
    question: '99. How do you use a Cursor in SQL? List its 5 lifecycle steps.',
    shortAnswer:
      '1) `DECLARE cursor_name CURSOR FOR SELECT ...` 2) `OPEN cursor_name` 3) `FETCH NEXT FROM cursor_name INTO @vars` (in a loop) 4) `CLOSE cursor_name` 5) `DEALLOCATE cursor_name` to free resources.',
    followUp: 'What is the difference between `CLOSE` and `DEALLOCATE`?',
  },
  {
    id: 'iq-sql-100',
    topic: 'SQL',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP', 'Amazon'],
    question: '100. What is the use of the `INTERSECT` operator?',
    shortAnswer:
      '`INTERSECT` combines two `SELECT` statements and returns only the distinct rows that appear in BOTH result sets (the set intersection).',
    followUp: 'How can you simulate `INTERSECT` in MySQL versions that did not support it?',
  },
];
