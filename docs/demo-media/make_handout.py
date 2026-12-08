"""Nodus demo media: the Databases normal-forms handout. Usage: python3 make_handout.py ../../public/demo/normal-forms.pdf (needs reportlab)."""
import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

ss = getSampleStyleSheet()
h1, h2, body = ss["Title"], ss["Heading2"], ss["BodyText"]
small = ParagraphStyle("small", parent=body, fontSize=8, textColor=colors.grey)
doc = SimpleDocTemplate(sys.argv[1], pagesize=A4, title="Normal forms handout", author="DATH 261 team",
                        leftMargin=56, rightMargin=56, topMargin=56, bottomMargin=56)
def tbl(rows):
    t = Table(rows, hAlign="LEFT")
    t.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.6, colors.black),
                           ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#ffd23f")),
                           ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"), ("FONTSIZE", (0, 0), (-1, -1), 9)]))
    return t
s = [Paragraph("Normal forms handout", h1),
     Paragraph("Databases · Nodus demo course material · made for the DATH 261 project", small), Spacer(1, 10),
     Paragraph("Why normalise?", h2),
     Paragraph("A badly designed table repeats facts. Repeated facts cause <b>update anomalies</b> (change one copy, forget another), "
               "<b>insertion anomalies</b> (cannot store a fact without an unrelated one) and <b>deletion anomalies</b> "
               "(deleting a row loses a fact you wanted to keep). Normal forms are rules that remove these problems "
               "by splitting tables along their functional dependencies.", body),
     Paragraph("Running example", h2),
     Paragraph("One table records which student takes which course, with the lecturer and the student's email:", body), Spacer(1, 6),
     tbl([["student_id", "email", "course_id", "course_title", "lecturer", "grade"],
          ["S1", "an@uni.edu", "CO3103", "Algorithms", "Le", "8.5"],
          ["S1", "an@uni.edu", "CO2013", "Databases", "Pham", "9.0"],
          ["S2", "binh@uni.edu", "CO3103", "Algorithms", "Le", "7.0"]]), Spacer(1, 6),
     Paragraph("Functional dependencies: student_id → email; course_id → course_title, lecturer; "
               "(student_id, course_id) → grade. The key is (student_id, course_id).", body),
     Paragraph("First normal form (1NF)", h2),
     Paragraph("Every attribute holds one atomic value and every row is unique. A column such as "
               "<i>courses = 'CO3103, CO2013'</i> breaks 1NF; give each course its own row instead. The table above is in 1NF.", body),
     Paragraph("Second normal form (2NF)", h2),
     Paragraph("1NF, and no non-key attribute depends on only <b>part</b> of a composite key. Here email depends on student_id alone "
               "and course_title on course_id alone, so the table is not in 2NF. Split it:", body), Spacer(1, 6),
     tbl([["Table", "Columns", "Key"], ["Student", "student_id, email", "student_id"],
          ["Course", "course_id, course_title, lecturer", "course_id"],
          ["Enrolment", "student_id, course_id, grade", "(student_id, course_id)"]]),
     Paragraph("Third normal form (3NF)", h2),
     Paragraph("2NF, and no non-key attribute depends on another non-key attribute (no transitive dependency). "
               "If Course also stored lecturer_office, then course_id → lecturer → lecturer_office is transitive; "
               "move lecturer and office into a Lecturer table and keep lecturer_id in Course.", body),
     Paragraph("Boyce-Codd normal form (BCNF)", h2),
     Paragraph("For every non-trivial dependency X → Y, X is a superkey. BCNF is stricter than 3NF and matters when a table "
               "has overlapping candidate keys. Most designs that reach 3NF are already in BCNF.", body),
     Paragraph("Checklist", h2),
     Paragraph("1. List the functional dependencies. 2. Find the candidate keys. 3. Remove partial dependencies (2NF). "
               "4. Remove transitive dependencies (3NF). 5. Check every determinant is a key (BCNF). "
               "6. Make sure joins rebuild the original data (lossless) and every dependency is still enforceable.", body),
     Paragraph("Practice", h2),
     Paragraph("Normalise Order(order_id, customer_id, customer_name, product_id, product_name, qty) to 3NF. "
               "Hint: start from order_id, product_id → qty.", body)]
doc.build(s)
