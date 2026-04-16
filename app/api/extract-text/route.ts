import { NextRequest, NextResponse } from "next/server";
import PDFParser from "pdf2json";

import { extractTextFromFile } from "@/utils/extractTextFromFile";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Check file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size exceeds the limit of 10 MB" },
        { status: 400 },
      );
    }

    // Check file type
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file type. Please upload a PDF or DOCX file." },
        { status: 400 },
      );
    }

    let extractedText = "";

    if (file.type === "application/pdf") {
      try {
        // Convert ArrayBuffer to Buffer, then to Uint8Array
        const fileBuffer = Buffer.from(await file.arrayBuffer());

        // Parse the PDF using pdf2json
        extractedText = await new Promise<string>((resolve, reject) => {
          const pdfParser = new (PDFParser as any)(null, 1);

          pdfParser.on("pdfParser_dataError", (errData: any) => {
            // console.log("PDF parsing error:", errData.parserError);
            reject(
              new Error("Failed to parse PDF", { cause: errData.parserError }),
            );
          });

          pdfParser.on("pdfParser_dataReady", () => {
            try {
              const text = (pdfParser as any).getRawTextContent();

              resolve(text || "");
            } catch (error) {
              reject(
                new Error("Failed to extract text from PDF", { cause: error }),
              );
            }
          });

          pdfParser.parseBuffer(fileBuffer);
        });
      } catch (error) {
        // throw new Error("PDF processing error:", { cause: error });

        return NextResponse.json(
          { error: "Failed to process PDF file" },
          { status: 500 },
        );
      }
    } else if (
      file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      // Handle DOCX using existing utility
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      extractedText = await extractTextFromFile(buffer, file.type);
    }

    if (!extractedText.trim()) {
      return NextResponse.json(
        { error: "No text content found in the file" },
        { status: 400 },
      );
    }

    return NextResponse.json({ text: extractedText });
  } catch (error) {
    // console.error("Error in extract-text API:", error);
    return NextResponse.json(
      { error: "Error extracting text from the file" },
      { status: 500 },
    );
  }
}
