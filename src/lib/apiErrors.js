import { NextResponse } from "next/server";

export const GENERIC_SERVER_ERROR =
  "Unable to complete the request. Please try again.";

export const serverError = (error, label = "API") => {
  console.error(`[${label}]`, error?.message || error);
  return NextResponse.json({ error: GENERIC_SERVER_ERROR }, { status: 500 });
};

export const clientError = (message, status = 400) =>
  NextResponse.json({ error: message }, { status });
