-- sample data for one-to-one
INSERT INTO profile_2313040137 (id, bio) VALUES (1, 'Bio of profile 1');
INSERT INTO profile_2313040137 (id, bio) VALUES (2, 'Bio of profile 2');

INSERT INTO user_2313040137 (id, name, profile_id) VALUES (1, 'Alice2313040137', 1);
INSERT INTO user_2313040137 (id, name, profile_id) VALUES (2, 'Bob2313040137', 2);

-- sample data for one-to-many
INSERT INTO department_2313040137 (id, name) VALUES (10, 'Sales2313040137');
INSERT INTO department_2313040137 (id, name) VALUES (20, 'Engineering2313040137');

INSERT INTO employee_2313040137 (id, name, dept_id) VALUES (100, 'EmpA2313040137', 10);
INSERT INTO employee_2313040137 (id, name, dept_id) VALUES (101, 'EmpB2313040137', 10);
INSERT INTO employee_2313040137 (id, name, dept_id) VALUES (200, 'EmpC2313040137', 20);
