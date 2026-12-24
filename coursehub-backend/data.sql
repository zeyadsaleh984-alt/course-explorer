--
-- PostgreSQL database dump
--

\restrict Y29rCK3dbgGSzkOBYxf93JQPwiVBIcYSVQCmfTeaIGrgHOIeiyDFHJCx4kWbCGK

-- Dumped from database version 19.0
-- Dumped by pg_dump version 19.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: courses; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.courses (id, title, category, price, description, rating, students, instructor, image, what_you_will_learn) FROM stdin;
1	React JS	Frontend	25.00	Learn React from zero	0.0	0	Osama Elzero	/images/react-course.png	["Understand React Components", "Work with Props and State", "Handle Events in React", "Build Interactive User Interfaces"]
2	Python	Programming	20.00	Learn Python programming	0.0	0	Ahmed	/images/python-course.png	[]
3	JavaScript	Frontend	15.00	Learn JavaScript	0.0	0	Dr.Osama	/images/javascript-course.png	[]
4	Git & GitHub	DevOps	30.00	Learn Git and GitHub	0.0	0	Eng.Ziad	/images/git&github-course.png	[]
5	C++	Programming	40.00	Learn C++ programming	0.0	0	Eng.Mohamed	/images/c++-course.png	[]
6	SQL	Database	35.00	Learn SQL programming	0.0	0	Dr.Mohamed	/images/SQL-course.png	[]
7	Node.js	Backend	40.00	Learn Node.js programming	0.0	0	Eng.Mohamed	/images/nodsjs-course.png	[]
8	HTML & CSS	Frontend	30.00	Learn HTML and CSS	0.0	0	Eng.Mohamed	/images/html-css-course.png	[]
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, name, email, password_hash, created_at, avatar_url) FROM stdin;
1	Test User	test@example.com	$2b$12$5V78vymkT2bj2SXAx/CE0e8rpDQV2/PuYACEVR3x0YioidsBKa9LG	2026-12-21 19:33:24.09103	\N
4	ZIAD	zeyah984@gmail.com	$2b$12$i7bv9iKOpDaD1baUlDQyb.M.MqIaqQFQqECTcKxTmnR.cM8X4UQ4K	2026-12-21 20:24:34.940354	\N
5	fdbdf	ze4@gmail.com	$2b$12$PkdMUvFTyGd5d/dKg5bW1eDk5UzPs4mloLn8mB7aH9Xh6TcUrNSgy	2026-12-22 19:19:11.162793	\N
6	ziad ahmed saleh	zeyad@gmail.com	$2b$12$3ALklJonW89a25nNXRoGlOT1pA45wTwAIPy0P9DNpxFqOqbynd4Ya	2026-12-22 19:48:40.339853	\N
7	zx	z84@gmail.com	$2b$12$PDMwPYm3cDJx/vORL3BoE.OdfU1TtRT.FD6PX9QPkDMjj5bKvXxQu	2026-12-22 20:02:33.311254	\N
2	ziad	zeyadsaleh984@gmail.com	$2b$12$wp5PJl/3HSub047/KodoZuV8Ss.hlrt6wbfdSIjoAUc0umWlvno/O	2026-12-21 20:13:50.353396	https://res.cloudinary.com/l5qiczrp/image/upload/v1798117246/coursehub/profile-pictures/wzbsnkgmmswd7osaqerx.jpg
\.


--
-- Data for Name: favorites; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.favorites (id, user_id, course_id, created_at) FROM stdin;
1	1	1	2026-12-21 19:55:57.359192
\.


--
-- Data for Name: password_resets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.password_resets (id, user_id, token_hash, expires_at, created_at) FROM stdin;
\.


--
-- Name: courses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.courses_id_seq', 9, true);


--
-- Name: favorites_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.favorites_id_seq', 8, true);


--
-- Name: password_resets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.password_resets_id_seq', 3, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 7, true);


--
-- PostgreSQL database dump complete
--

\unrestrict Y29rCK3dbgGSzkOBYxf93JQPwiVBIcYSVQCmfTeaIGrgHOIeiyDFHJCx4kWbCGK

