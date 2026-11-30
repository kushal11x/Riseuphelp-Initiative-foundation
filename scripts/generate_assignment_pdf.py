import os
import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.pdfgen import canvas
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable, Image as RLImage
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT, TA_JUSTIFY

class NumberedCanvas(canvas.Canvas):
    """
    Two-pass canvas to dynamically compute and print total page count
    along with running header and footer.
    """
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica-Bold", 7.5)
        self.setFillColor(colors.HexColor('#064E3B'))

        # Running header on Page 2 and above
        if self._pageNumber > 1:
            self.setStrokeColor(colors.HexColor('#E2E8F0'))
            self.setLineWidth(0.6)
            self.line(36, 802, 559, 802)
            self.drawString(36, 808, "RISE UP HELP INITIATIVE FOUNDATION")
            self.setFont("Helvetica", 7.5)
            self.setFillColor(colors.HexColor('#64748B'))
            self.drawRightString(559, 808, "FELLOWSHIP RESEARCH DOSSIER • REF: RUH-FWP-2026-TASK-01")

        # Bottom footer rule on all pages
        self.setStrokeColor(colors.HexColor('#E2E8F0'))
        self.setLineWidth(0.6)
        self.line(36, 38, 559, 38)

        self.setFont("Helvetica", 7.5)
        self.setFillColor(colors.HexColor('#64748B'))
        footer_left = "Rise Up Help Initiative Foundation (Govt. Reg. Section 8 Non-Profit | CIN: U88900RJ2024NPL093120 | 80G Certified)"
        self.drawString(36, 26, footer_left)

        page_str = f"Page {self._pageNumber} of {page_count}"
        self.setFont("Helvetica-Bold", 7.5)
        self.setFillColor(colors.HexColor('#064E3B'))
        self.drawRightString(559, 26, page_str)
        self.restoreState()


def build_fellowship_pdf(output_paths):
    styles = getSampleStyleSheet()

    # Custom styles
    # Primary Palette
    C_PRIMARY = colors.HexColor('#064E3B')      # Deep Emerald Green
    C_SECONDARY = colors.HexColor('#047857')    # Medium Green
    C_ACCENT = colors.HexColor('#B45309')       # Warm Amber/Gold
    C_TEXT = colors.HexColor('#0F172A')         # Slate 900
    C_MUTED = colors.HexColor('#475569')        # Slate 600
    C_BG_LIGHT = colors.HexColor('#F8FAFC')     # Slate 50
    C_BG_GREEN = colors.HexColor('#F0FDF4')     # Green 50
    C_BORDER = colors.HexColor('#CBD5E1')       # Slate 300

    title_org_style = ParagraphStyle(
        'OrgTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16,
        textColor=C_PRIMARY,
        alignment=TA_LEFT
    )

    reg_tag_style = ParagraphStyle(
        'RegTag',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=7,
        leading=9,
        textColor=colors.HexColor('#047857'),
        alignment=TA_LEFT
    )

    doc_badge_style = ParagraphStyle(
        'DocBadge',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10,
        textColor=colors.white,
        alignment=TA_CENTER
    )

    hero_title_style = ParagraphStyle(
        'HeroTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=15,
        leading=18,
        textColor=C_PRIMARY,
        alignment=TA_LEFT
    )

    hero_sub_style = ParagraphStyle(
        'HeroSub',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13,
        textColor=C_MUTED,
        alignment=TA_LEFT
    )

    sec_heading_style = ParagraphStyle(
        'SecHeading',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10.5,
        leading=14,
        textColor=C_PRIMARY,
        spaceAfter=4
    )

    body_style = ParagraphStyle(
        'BodyDark',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=12,
        textColor=C_TEXT,
        alignment=TA_JUSTIFY,
        spaceAfter=5
    )

    bullet_style = ParagraphStyle(
        'BulletText',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.2,
        leading=11.5,
        textColor=C_TEXT,
        alignment=TA_LEFT,
        leftIndent=12,
        spaceAfter=3
    )

    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10,
        textColor=colors.white,
        alignment=TA_CENTER
    )

    table_cell_style = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=7.8,
        leading=10.5,
        textColor=C_TEXT,
        alignment=TA_LEFT
    )

    table_cell_bold = ParagraphStyle(
        'TableCellBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=7.8,
        leading=10.5,
        textColor=C_PRIMARY,
        alignment=TA_LEFT
    )

    callout_bold = ParagraphStyle(
        'CalloutBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=12,
        textColor=C_PRIMARY,
        alignment=TA_LEFT
    )

    callout_text = ParagraphStyle(
        'CalloutText',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=11,
        textColor=C_TEXT,
        alignment=TA_LEFT
    )

    # Prepare document flowables
    story = []

    # ---------------- HEADER TABLE ----------------
    # Left: Logo + Org Name + Legal
    # Right: Admissions Badge & Ref Number
    logo_path = os.path.abspath(r'C:\Users\Administrator\.gemini\antigravity\scratch\riseuphelp-app\public\logo.png')
    logo_flowable = None
    if os.path.exists(logo_path):
        logo_flowable = RLImage(logo_path, width=72, height=40)
    else:
        logo_flowable = Paragraph("<b>RISE UP HELP</b>", title_org_style)

    org_text = Paragraph(
        "<b>RISE UP HELP INITIATIVE FOUNDATION</b><br/>"
        "<font size=7 color='#047857'><b>Govt. Registered Section 8 Non-Profit • 80G Certified • NITI Aayog NGO Darpan</b></font><br/>"
        "<font size=7 color='#64748B'>CIN: U88900RJ2024NPL093120 • Central Secretariat: Jaipur, Rajasthan, India • www.riseuphelp.org</font>",
        title_org_style
    )

    header_table_data = [
        [logo_flowable, org_text]
    ]
    header_table = Table(header_table_data, colWidths=[80, 443])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('TOPPADDING', (0,0), (-1,-1), 0),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 4))
    story.append(HRFlowable(width="100%", thickness=1.5, color=C_PRIMARY, spaceBefore=2, spaceAfter=8))

    # ---------------- HERO TITLE & BADGE ----------------
    badge_data = [
        [
            Paragraph("<b>NATIONAL ADMISSIONS DOCKET • WINTER 2026 COHORT</b>", doc_badge_style)
        ]
    ]
    badge_table = Table(badge_data, colWidths=[523], rowHeights=[18])
    badge_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_PRIMARY),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(badge_table)
    story.append(Spacer(1, 6))

    story.append(Paragraph(
        "National Youth Social Impact & Policy Fellowship",
        hero_title_style
    ))
    story.append(Spacer(1, 2))
    story.append(Paragraph(
        "<b>Candidate Evaluation Dossier • Track B: Remote Healthcare & Nutrition Strategy</b><br/>"
        "<i>Practical research assignment designed to assess analytical clarity, grassroots empathy, and scalable problem-solving.</i>",
        hero_sub_style
    ))
    story.append(Spacer(1, 6))

    # ---------------- METADATA GRID BOX ----------------
    meta_data = [
        [
            Paragraph("<b>Dossier Reference ID:</b>", callout_bold),
            Paragraph("RUH-FWP-2026-TASK-01", callout_text),
            Paragraph("<b>Fellowship Stream:</b>", callout_bold),
            Paragraph("Track B: Remote Policy & Research", callout_text)
        ],
        [
            Paragraph("<b>Assigned Window:</b>", callout_bold),
            Paragraph("3 to 5 Days from issuance", callout_text),
            Paragraph("<b>Official Dispatch Email:</b>", callout_bold),
            Paragraph("support@riseuphelp.org", callout_text)
        ],
        [
            Paragraph("<b>Acceptable Format:</b>", callout_bold),
            Paragraph("PDF / Google Docs / PPT (5-7 slides)", callout_text),
            Paragraph("<b>Target Length:</b>", callout_bold),
            Paragraph("800 to 1,200 Words (or concise presentation)", callout_text)
        ]
    ]
    meta_table = Table(meta_data, colWidths=[120, 141, 120, 142])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_BG_LIGHT),
        ('BOX', (0,0), (-1,-1), 0.8, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.4, colors.HexColor('#E2E8F0')),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 8))

    # ---------------- SECTION 1: PROGRAM OVERVIEW ----------------
    story.append(Paragraph("1. Program Context & Fellowship Objective", sec_heading_style))
    story.append(Paragraph(
        "Rise Up Help Initiative Foundation is a registered Section 8 non-profit organization leading verified grassroots humanitarian interventions in Rajasthan. Our flagship initiatives include daily fresh therapeutic nutrition distribution (pomegranate juice, fresh coconut water, and high-protein nutrition) for destitute chemotherapy cancer patients outside SMS Hospital and Mahila Hospital in Jaipur, alongside free slum education and healthcare monitoring centers for underprivileged children.",
        body_style
    ))
    story.append(Paragraph(
        "The <b>National Youth Social Impact & Policy Fellowship</b> is an intensive, merit-based program connecting India's most driven high-school, undergraduate, and post-graduate students with frontline social challenges. As an outstation / remote fellow under <b>Track B</b>, your role is not theoretical paperwork—it directly drives the blueprint our on-ground volunteers deploy across slums and hospital corridors.",
        body_style
    ))
    story.append(Spacer(1, 6))

    # ---------------- SECTION 2: THE PROBLEM STATEMENT ----------------
    story.append(Paragraph("2. The Real-World Challenge & Problem Statement", sec_heading_style))
    story.append(Paragraph(
        "<b>Core Topic:</b> <i>\"Designing a Scalable, Low-Cost Supplementary Nutrition Model for Vulnerable Urban Slum Households & Destitute Hospital Outpatients\"</i>",
        body_style
    ))
    story.append(Paragraph(
        "While government welfare schemes (such as the Public Distribution System - PDS) supply baseline carbohydrates (wheat, rice), underprivileged cancer patients, lactating mothers, and children residing in urban slum clusters face a severe <b>\"hidden hunger\" crisis</b>—a fatal deficit of bioavailable protein, iron, folate, and immune-supporting antioxidants. Furthermore, poverty forces patient caregivers to camp for weeks on open hospital sidewalks with zero clean refrigeration, cooking fuel, or clean drinking water.",
        body_style
    ))
    story.append(Spacer(1, 6))

    # ---------------- SECTION 3: KEY DELIVERABLES (MODULES) ----------------
    story.append(Paragraph("3. Specific Candidate Deliverables (Answer All 4 Modules)", sec_heading_style))

    # Table for the 4 modules
    module_data = [
        [
            Paragraph("<b>Module & Focus</b>", table_header_style),
            Paragraph("<b>Core Question & Required Actionable Details</b>", table_header_style),
            Paragraph("<b>Weightage</b>", table_header_style)
        ],
        [
            Paragraph("<b>Module 1:<br/>Root-Cause & Gap Analysis</b>", table_cell_bold),
            Paragraph(
                "Why do subsidized state food schemes fail to prevent acute malnutrition among chemotherapy patients and pregnant slum mothers? Identify <b>three critical structural bottlenecks</b> (e.g., lack of cold storage, high cost of micronutrient-dense foods, metabolic stress of illness) and explain how community-led interventions can bridge this gap.",
                table_cell_style
            ),
            Paragraph("<b>25%</b>", table_cell_bold)
        ],
        [
            Paragraph("<b>Module 2:<br/>The ₹50–₹70 High-Nutrition Kit</b>", table_cell_bold),
            Paragraph(
                "Formulate a practical, ready-to-consume (or minimal-prep) supplementary nutrition kit costing strictly between <b>₹50 and ₹70 per beneficiary</b>.<br/>"
                "• Specify exact food items (e.g., roasted chana, sattu, jaggery, nuts/seeds, ORS/electrolyte, fresh fruit).<br/>"
                "• Detail estimated protein (grams) and calorie count per kit.<br/>"
                "• Ensure shelf-life of at least 48–72 hours without refrigeration in hot/dusty conditions.",
                table_cell_style
            ),
            Paragraph("<b>35%</b>", table_cell_bold)
        ],
        [
            Paragraph("<b>Module 3:<br/>Volunteer SOP & Hygiene Protocol</b>", table_cell_bold),
            Paragraph(
                "Outline a bulletproof <b>Standard Operating Procedure (SOP)</b> for a team of 4 student volunteers distributing 100 nutrition kits outside a public hospital or inside an urban slum.<br/>"
                "• Pre-distribution hygiene & food inspection safeguards.<br/>"
                "• Crowd management and dignified queue protocols (preventing stampedes or humiliation).<br/>"
                "• Sensitization training: How volunteers must speak respectfully with distressed patients.",
                table_cell_style
            ),
            Paragraph("<b>20%</b>", table_cell_bold)
        ],
        [
            Paragraph("<b>Module 4:<br/>Impact Metrics & Donor Proof</b>", table_cell_bold),
            Paragraph(
                "How should our field team verify that kits reached genuine beneficiaries without leakages? Suggest <b>3 simple digital verification metrics</b> that a volunteer can capture via smartphone in 30 seconds (e.g., anonymized token/mobile OTP, geotagged photo, OPD card stamp) that satisfy rigorous corporate CSR audit standards.",
                table_cell_style
            ),
            Paragraph("<b>20%</b>", table_cell_bold)
        ]
    ]

    module_table = Table(module_data, colWidths=[110, 353, 60])
    module_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY),
        ('ALIGN', (0,0), (-1,0), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('GRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 5),
        ('RIGHTPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(module_table)

    story.append(PageBreak())

    # ---------------- PAGE 2: SUBMISSION GUIDELINES & PERKS ----------------
    story.append(Spacer(1, 4))
    story.append(Paragraph("4. Submission Protocol & Formatting Guidelines", sec_heading_style))
    story.append(Paragraph(
        "To ensure fair, objective, and unbiased evaluation by our admissions jury, all candidates must adhere strictly to the following parameters:",
        body_style
    ))

    sub_guidelines = [
        "<b>Document Format:</b> Submit either as a <b>PDF document / Google Docs link</b> (800 to 1,200 words) OR a concise <b>Slide Deck (PPT / PDF, 5 to 7 slides)</b>. Diagrams, tables, and itemized cost breakdowns are highly encouraged.",
        "<b>Submission Channel:</b> Email your completed file directly to <b>support@riseuphelp.org</b> with the official subject format:",
        "<font color='#064E3B'><b>&nbsp;&nbsp;&nbsp;&nbsp;Fellowship Submission - [Your Full Name] - [Your City] - RUH-2026</b></font>",
        "<b>Plagiarism & AI Policy:</b> You are welcome to use research papers, government reports (NFHS-5, NITI Aayog), and AI tools for brainstorming. However, your proposed nutrition kit, cost calculations, and SOP must be original and practical. Direct copy-pasting of generic essays will result in immediate disqualification.",
        "<b>Submission Deadline:</b> You must submit your dossier within <b>3 to 5 calendar days</b> from the date you received this notification docket."
    ]
    for bullet in sub_guidelines:
        story.append(Paragraph(f"• {bullet}", bullet_style))
    story.append(Spacer(1, 6))

    # ---------------- SECTION 5: EVALUATION CRITERIA ----------------
    story.append(Paragraph("5. Jury Evaluation Matrix", sec_heading_style))

    eval_data = [
        [
            Paragraph("<b>Criteria</b>", table_header_style),
            Paragraph("<b>Weight</b>", table_header_style),
            Paragraph("<b>What the Selection Panel Looks For</b>", table_header_style)
        ],
        [
            Paragraph("<b>On-Ground Feasibility</b>", table_cell_bold),
            Paragraph("<b>40%</b>", table_cell_bold),
            Paragraph("Can this ₹50-₹70 kit actually be procured and distributed tomorrow in a Jaipur slum without spoiling? Are the budget assumptions realistic?", table_cell_style)
        ],
        [
            Paragraph("<b>Analytical Depth</b>", table_cell_bold),
            Paragraph("<b>30%</b>", table_cell_bold),
            Paragraph("Does the submission show clear understanding of nutritional deficiency, caloric requirements, and healthcare bottlenecks in India?", table_cell_style)
        ],
        [
            Paragraph("<b>Empathy & Dignity</b>", table_cell_bold),
            Paragraph("<b>15%</b>", table_cell_bold),
            Paragraph("Does the distribution SOP respect the privacy, emotional dignity, and cultural sensitivities of impoverished patients?", table_cell_style)
        ],
        [
            Paragraph("<b>Clarity & Structure</b>", table_cell_bold),
            Paragraph("<b>15%</b>", table_cell_bold),
            Paragraph("Concise, well-organized headings, clear numerical tables, actionable bullet points, and professional visual presentation.", table_cell_style)
        ]
    ]
    eval_table = Table(eval_data, colWidths=[120, 55, 348])
    eval_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY),
        ('ALIGN', (0,0), (-1,0), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('GRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 5),
        ('RIGHTPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(eval_table)
    story.append(Spacer(1, 8))

    # ---------------- SECTION 6: FELLOWSHIP PRIVILEGES & RECOGNITION ----------------
    story.append(Paragraph("6. Official Fellowship Recognition & Career Perks", sec_heading_style))
    perks_list = [
        "<b>Govt. Section 8 Registered Certificate:</b> Official Certificate of Completion issued under the corporate seal of Rise Up Help Initiative Foundation (Govt. of India registered non-profit), verifiable online for college credits and internships.",
        "<b>Founder's Letter of Recommendation (LOR):</b> The top 10% highest-scoring fellows receive an exclusive personalized LOR signed by our founder/chairperson for university admissions (Ivy League, IIMs, NLUs, TISS) and job placements.",
        "<b>Policy Implementation on the Ground:</b> Outstanding nutrition kit designs will be sponsored, funded, and physically piloted by our volunteer relief teams across Jaipur hospitals in your name.",
        "<b>National Leadership Chapter:</b> Selected fellows will be invited to spearhead their regional campus chapters, mentoring future fellowship cohorts and directing state-level CSR fundraising."
    ]
    for perk in perks_list:
        story.append(Paragraph(f"✓ {perk}", bullet_style))
    story.append(Spacer(1, 10))

    # ---------------- OFFICIAL SIGN-OFF & SEAL BOX ----------------
    signoff_data = [
        [
            Paragraph(
                "<b>OFFICIAL ADMISSIONS CELL & SECRETARIAT</b><br/>"
                "Rise Up Help Initiative Foundation • National Fellowship Board<br/>"
                "<font color='#047857'><b>Website:</b> https://riseuphelp.org/fellowship &nbsp;|&nbsp; <b>Email:</b> support@riseuphelp.org</font><br/>"
                "<font color='#64748B' size=7>Registered Office: Jaipur, Rajasthan 302028 • Helpline: +91 9828291119</font>",
                callout_text
            ),
            Paragraph(
                "<font color='#064E3B'><b>[VERIFIED DOSSIER]</b></font><br/>"
                "Document Ref: <b>RUH-FWP-2026-TASK</b><br/>"
                "Authorized by Selection Committee<br/>"
                "<i>Issued for Selected Candidates Only</i>",
                ParagraphStyle('SignoffRight', parent=callout_text, alignment=TA_RIGHT)
            )
        ]
    ]
    signoff_table = Table(signoff_data, colWidths=[330, 193])
    signoff_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_BG_GREEN),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#A7F3D0')),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(signoff_table)

    # Build the document for each output path
    for out_path in output_paths:
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        doc = SimpleDocTemplate(
            out_path,
            pagesize=A4,
            leftMargin=36,
            rightMargin=36,
            topMargin=36,
            bottomMargin=45
        )
        doc.build(story, canvasmaker=NumberedCanvas)
        print(f"Generated PDF successfully at: {out_path}")

if __name__ == '__main__':
    dest1 = os.path.abspath(r'C:\Users\Administrator\.gemini\antigravity\scratch\riseuphelp-app\public\fellowship-assignment-remote.pdf')
    dest2 = os.path.abspath(r'C:\Users\Administrator\.gemini\antigravity\brain\e6c58171-1b71-4e4c-97ed-7fc15e2ce788\fellowship-assignment-remote.pdf')
    build_fellowship_pdf([dest1, dest2])
