import { NextRequest, NextResponse } from "next/server";
import mammoth from "mammoth";
import PDFParser from "pdf2json";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fileName = body.fileName?.toLowerCase();
    const fileData = body.fileData;

    if (!fileName || !fileData) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
    }

    // ~10 MB file limit (base64 is about 4/3 of the file size)
    if (typeof fileData !== "string" || fileData.length > 14_000_000) {
      return NextResponse.json({ success: false, error: "Please upload a file of 10 MB or less." }, { status: 413 });
    }

    const buffer = Buffer.from(fileData, 'base64');
    let extractedText = "";

    if (fileName.endsWith(".pdf")) {
      const pdfParser = new PDFParser(null, true);
      
      extractedText = await new Promise<string>((resolve, reject) => {
        pdfParser.on("pdfParser_dataError", (err) => reject(err instanceof Error ? err : err.parserError));
        pdfParser.on("pdfParser_dataReady", () => {
          resolve(pdfParser.getRawTextContent());
        });
        pdfParser.parseBuffer(buffer);
      });
    } else if (fileName.endsWith(".docx")) {
      const result = await mammoth.extractRawText({ buffer });
      extractedText = result.value;
    } else if (fileName.endsWith(".txt")) {
      extractedText = buffer.toString("utf-8");
    } else {
      return NextResponse.json({ success: false, error: "Unsupported file type. Please upload a PDF, DOCX, or TXT file." }, { status: 400 });
    }

    // Clean up excessive whitespace
    extractedText = extractedText.replace(/\s+/g, ' ').trim();

    // If text is too long (e.g. > 15,000 chars), truncate it to avoid hitting token limits
    // in our basic AI implementation to save API tokens and prevent errors.
    if (extractedText.length > 20000) {
      extractedText = extractedText.substring(0, 20000) + "\n... [Only the first part of this long document is used.]";
    }

    if (!extractedText) {
      return NextResponse.json({ success: false, error: "Could not extract text from document. It might be empty or scanned." }, { status: 400 });
    }

    return NextResponse.json({ success: true, text: extractedText });
  } catch (error) {
    console.error("Document parsing error:", error);
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Document parsing failed:", msg);
    return NextResponse.json({ success: false, error: "This file could not be read. Try a different PDF, DOCX or TXT file." }, { status: 500 });
  }
}
