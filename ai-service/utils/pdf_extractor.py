
import fitz


def extract_pdf_text(pdf_bytes):
    try:
        document = fitz.open(
            stream=pdf_bytes,
            filetype="pdf"
        )

        text = "\n".join(
            page.get_text() for page in document
        )

        document.close()

        if not text.strip():
            raise ValueError(
                "No readable text found in PDF"
            )

        return text

    except Exception as error:
        raise ValueError(
            f"PDF extraction failed: {str(error)}"
        ) from error
