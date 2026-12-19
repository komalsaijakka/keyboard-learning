from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.pagesizes import landscape, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    HRFlowable,
)


def generate_certificate(certificate):
    buffer = BytesIO()

    document = SimpleDocTemplate(
        buffer,
        pagesize=landscape(A4),
        rightMargin=55,
        leftMargin=55,
        topMargin=55,
        bottomMargin=45,
    )

    styles = getSampleStyleSheet()

    brand_style = ParagraphStyle(
        "Brand",
        parent=styles["Normal"],
        fontSize=18,
        textColor=colors.HexColor("#635BFF"),
        alignment=TA_CENTER,
        spaceAfter=15,
    )

    title_style = ParagraphStyle(
        "CertificateTitle",
        parent=styles["Title"],
        fontSize=32,
        textColor=colors.HexColor("#24213D"),
        alignment=TA_CENTER,
        spaceAfter=20,
    )

    normal_style = ParagraphStyle(
        "CertificateText",
        parent=styles["Normal"],
        fontSize=14,
        leading=23,
        alignment=TA_CENTER,
        textColor=colors.HexColor("#444444"),
    )

    student_style = ParagraphStyle(
        "StudentName",
        parent=styles["Heading1"],
        fontSize=27,
        alignment=TA_CENTER,
        textColor=colors.HexColor("#635BFF"),
        spaceBefore=15,
        spaceAfter=15,
    )

    small_style = ParagraphStyle(
        "CertificateDetails",
        parent=styles["Normal"],
        fontSize=9,
        alignment=TA_CENTER,
        textColor=colors.HexColor("#777777"),
    )

    student_name = (
        getattr(certificate.user, "display_name", "")
        or certificate.user.email
    )

    story = [
        Paragraph("KEYPATH", brand_style),
        HRFlowable(
            width="70%",
            thickness=2,
            color=colors.HexColor("#635BFF"),
            hAlign="CENTER",
        ),
        Spacer(1, 25),
        Paragraph("CERTIFICATE OF COMPLETION", title_style),
        Paragraph("This certificate is proudly presented to", normal_style),
        Spacer(1, 10),
        Paragraph(student_name, student_style),
        Paragraph(
            "For successfully completing all 18 lessons "
            "of the Keypath Typing Learning Curriculum.",
            normal_style,
        ),
        Spacer(1, 35),
        HRFlowable(
            width="50%",
            thickness=1,
            color=colors.HexColor("#BBBBBB"),
            hAlign="CENTER",
        ),
        Spacer(1, 15),
        Paragraph(
            f"Certificate ID: {certificate.certificate_id}",
            small_style,
        ),
        Paragraph(
            f"Issued on: {certificate.issued_at.strftime('%B %d, %Y')}",
            small_style,
        ),
        Spacer(1, 20),
        Paragraph("KEYPATH • THE ART OF TYPING", brand_style),
    ]

    document.build(story)

    buffer.seek(0)

    return buffer