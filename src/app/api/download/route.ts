import { NextResponse } from "next/server";
import { execSync } from "child_process";
import { readFileSync } from "fs";

export async function GET() {
  try {
    execSync(
      'cd /app && zip -r /tmp/dar-control-project.zip . -x "node_modules/*" -x ".next/*" -x ".git/*" -x "package-lock.json" -x "next-env.d.ts" -x "setup.ps1" -x "setup-windows.bat"',
      { stdio: "pipe" }
    );
    const zipBuffer = readFileSync("/tmp/dar-control-project.zip");
    return new NextResponse(zipBuffer, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": "attachment; filename=dar-control.zip",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to create archive" }, { status: 500 });
  }
}
