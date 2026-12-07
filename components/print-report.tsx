"use client";

import { Printer } from "lucide-react";
import { Button } from "./ui/primitives";

export function PrintReport() {
  return <Button variant="outline" className="print-report" onClick={() => window.print()}><Printer size={16} />Print or save PDF</Button>;
}
