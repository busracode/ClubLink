# 5.3 Academic Literature Review

The review covers three themes: (1) why student clubs and extra-curricular activities matter, which justifies investing in a platform that increases participation; (2) digital attendance systems based on QR codes, which inform our check-in design; and (3) software size and effort estimation, which underpins Section 5.5. All sources are peer-reviewed journal or conference papers and are listed in Section 5.15.

## 5.3.1 Value of student clubs and extra-curricular activities

| # | Source | Method | Key finding | Implication for ClubLink |
| --- | --- | --- | --- | --- |
| 1 | Buckley & Lee (2021), *Active Learning in Higher Education* | Large qualitative survey of students | Beyond academic and skills benefits, students attribute many additional benefits of the overall student experience to extra-curricular activity. | Participation itself is valuable; the system should lower the barrier to joining clubs and events. |
| 2 | Winstone, Balloo, Gravett, Jacobs & Keen (2022), *Active Learning in Higher Education* | Two online surveys, mixed methods | Engagement in extra-curricular activities mediates the link between extraversion and both wellbeing and sense of belonging; not all students benefit equally, and access matters for equity. | A single, easy-to-find catalogue of clubs and open events helps less sociable students discover opportunities. |
| 3 | Foley, Darcy, Hergesell, Almond, McDonald, Nguyen & Morgan-Brett (2023), *Leisure Studies* | Survey of club members | Participation in university-based clubs contributes to graduate attributes such as leadership, teamwork, communication and resilience; competitive sport showed a stronger effect than social-cultural clubs. | Club officers develop leadership skills; reducing their administrative workload lets them focus on activities. |
| 4 | Li, Hu, Wang & Xia (2023), *Frontiers in Psychology* | Survey analysed with the input–environment–output model | Involvement, student leadership and social practice in extra-curricular education contribute to postgraduate attribute development, but participation is limited by students' time and energy. | Saving students' and officers' time (quick registration, no paper forms) directly supports participation. |
| 5 | Dunstone (2021), *Student Engagement in Higher Education Journal* | Qualitative case study (art and design) | Extra-curricular engagement activities form communities of practice in which students move from newcomers to expert practitioners. | Membership roles (member → officer → president) model this progression in the data model. |

## 5.3.2 QR-code based attendance systems

| # | Source | Method | Key finding | Implication for ClubLink |
| --- | --- | --- | --- | --- |
| 6 | Masalha & Hirzallah (2014), *International Journal of Advanced Computer Science and Applications* | System design and implementation | A QR code displayed in class and scanned by students' smartphones speeds up attendance taking; the system includes identity checks to prevent false registrations. | QR attendance is feasible with ordinary smartphones; identity binding is needed to stop fraud. |
| 7 | Shah (2020), *International Journal of Computer Applications* | System design | Biometric and scanner-based attendance needs dedicated infrastructure or is tedious; a QR-based technique avoids extra hardware. Integration and request security remain open challenges. | ClubLink uses no special hardware; security is handled by signed JWT sessions and server-side validation. |
| 8 | Abu Sneineh & Salah (2025), *Journal of Electrical and Electronics Engineering* | System design and testing | A QR-code attendance system replaces manual attendance tracking for university students. | Confirms current relevance of QR attendance in universities. |

**Synthesis.** Most QR attendance papers put the QR code on the *lecturer's* screen and let students scan it, which allows students to forward the code to absent friends. ClubLink reverses the direction: every **ticket** has its own random, single-use token (no personal data inside the code), and only an authorised club officer can perform the check-in. The server rejects tokens that belong to another event, were already used or are outside the check-in window.

## 5.3.3 Software size and effort estimation

| # | Source | Key contribution | Use in this report |
| --- | --- | --- | --- |
| 9 | Albrecht & Gaffney (1983), *IEEE Transactions on Software Engineering* | Showed that function points (external inputs, outputs, inquiries and files) predict source lines of code and development effort. | Basis of the Function Point Analysis in Section 5.5.3. |

## 5.3.4 Existing solutions on the market

| Solution | Type | Strengths | Weaknesses for our context |
| --- | --- | --- | --- |
| **CampusGroups** (Ready Education) | Commercial campus engagement SaaS | Very complete: organisations, events, ticketing, payments, mobile app, branding | Licence quoted per institution; personal data hosted by a foreign vendor (KVKK cross-border transfer rules apply); far more features than needed |
| **Anthology Engage** | Commercial student-engagement SaaS | Mature organisation and event management, co-curricular pathways | Licence cost; competitors report vendor restructuring, creating continuity risk; limited customisation |
| **Modern Campus Involve (formerly Presence)** | Commercial SaaS | Events, attendance and engagement tracking | Licence cost; designed for US campuses; English-only workflows |
| **Eventbrite / Luma** | General event ticketing | Easy event pages, QR tickets, check-in apps | No club membership or approval workflow; not tied to university identity; fees on paid events |
| **Google Forms + Sheets + Instagram** (current practice) | Free general tools | Zero cost, familiar | No capacity control, no single catalogue, manual attendance, personal data scattered, no access control |
| **Student projects in the literature** (e.g. college event management systems in PHP/MySQL or MERN) | Academic prototypes | Show the feasibility of web-based campus event systems | Usually cover events only; little attention to membership approval, QR check-in security or privacy law |

## 5.3.5 What ClubLink does differently
1. **Membership + events + attendance in one system**, instead of only event ticketing or only organisation pages.
2. **Ticket-bound, single-use QR tokens** checked by an authorised officer, closing the "forward the QR code to a friend" loophole of lecturer-displayed QR systems.
3. **Business rules enforced on the server** with an explicit decision table (capacity, deadline, members-only events, duplicate tickets) and explicit state machines for memberships, events and tickets.
4. **KVKK by design**: mandatory consent with timestamp, bcrypt password hashing, role-based access, QR codes without personal data and self-service account anonymisation.
5. **Low cost and locally hosted**: open-source stack that the university's IT department can run on its own servers, keeping personal data in Turkey.
