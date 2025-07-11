"use client";

import { useRef, useEffect, useCallback } from "react";
import JsBarcode from "jsbarcode";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface LabelPrinterProps {
  isOpen: boolean;
  onClose: () => void;
  lote: string;
  quantidade: number;
  nomeProduto: string;
  ean: string;
}

export function LabelPrinter({
  isOpen,
  onClose,
  lote,
  quantidade,
  nomeProduto,
}: LabelPrinterProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const generateBarcodes = useCallback(() => {
    if (!printRef.current) return;

    const barcodes = printRef.current.querySelectorAll("canvas");
    console.log("Gerando códigos de barras para", barcodes.length, "canvas");
    console.log("Usando LOTE no código de barras:", lote);

    barcodes.forEach((canvas, index) => {
      try {
        // Garantir que o canvas tenha dimensões
        canvas.width = 40;
        canvas.height = 40;

        // Usar o LOTE do produto no código de barras
        JsBarcode(canvas, lote, {
          format: "CODE128",
          width: 1,
          height: 30,
          displayValue: false,
          margin: 2,
          background: "#ffffff",
          lineColor: "#000000",
        });
        console.log(`✓ Código de barras ${index + 1} gerado com lote: ${lote}`);
      } catch (error) {
        console.error(`Erro no canvas ${index}:`, error);
      }
    });
  }, [lote]);

  useEffect(() => {
    if (isOpen) {
      // Aguardar a renderização e então gerar os códigos
      setTimeout(() => {
        generateBarcodes();
      }, 300);
    }
  }, [isOpen, lote, generateBarcodes]);
  const handlePrint = () => {
    // Primeiro garantir que os códigos estejam gerados
    generateBarcodes();

    setTimeout(() => {
      // Criar uma nova janela para impressão com layout otimizado
      const printWindow = window.open("", "_blank");

      if (printWindow) {
        // Gerar HTML das etiquetas para impressão
        let labelsHTML = "";
        for (let i = 0; i < quantidade; i++) {
          labelsHTML += `
            <div class="label">
              <div class="website">prazozero.com.br</div>
              <div class="barcode">
                <canvas id="barcode-${i}"></canvas>
              </div>
              <div class="lote">${lote}</div>
            </div>
          `;
        }

        const printHTML = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>Etiquetas - ${nomeProduto}</title>
            <meta charset="utf-8">
            <style>
              @page {
                size: A4;
                margin: 10mm;
              }
              
              * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
              }
              
              body {
                font-family: Arial, sans-serif;
                background: white;
                color: black;
                font-size: 12pt;
              }
              
              .container {
                width: 100%;
                max-width: 190mm;
                margin: 0 auto;
              }
              
              .label-grid {
                display: grid;
                grid-template-columns: repeat(5, 35mm);
                gap: 2mm;
                justify-content: center;
                page-break-inside: avoid;
              }
              
              .label {
                width: 35mm;
                height: 25mm;
                border: 1px solid #000;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: space-between;
                padding: 1mm;
                background: white;
                page-break-inside: avoid;
                margin-bottom: 1mm;
              }
              
              .website {
                font-size: 8pt;
                font-weight: bold;
                text-align: center;
                color: #000;
                white-space: nowrap;
              }
              
              .barcode {
                flex: 1;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 100%;
              }
              
              .barcode canvas {
                max-width: 32mm;
                max-height: 15mm;
                width: auto;
                height: auto;
              }
              
              .lote {
                font-size: 0.7rem;
                text-align: center;
                color: #000;
                white-space: nowrap;
              }
              
              @media print {
                body {
                  -webkit-print-color-adjust: exact;
                  print-color-adjust: exact;
                }
                
                .label {
                  break-inside: avoid;
                }
              }
            </style>
            <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js"></script>
          </head>
          <body>
            <div class="container">
              <div class="label-grid">
                ${labelsHTML}
              </div>
            </div>
            
            <script>
              window.addEventListener('load', function() {
                // Aguardar carregamento da biblioteca
                setTimeout(() => {
                  // Gerar códigos de barras
                  for (let i = 0; i < ${quantidade}; i++) {
                    const canvas = document.getElementById('barcode-' + i);
                    if (canvas && typeof JsBarcode !== 'undefined') {
                      try {
                        canvas.width = 100;
                        canvas.height = 40;
                        JsBarcode(canvas, "${lote}", {
                          format: "CODE128",
                          width: 1,
                          height: 35,
                          displayValue: false,
                          margin: 0,
                          background: "#ffffff",
                          lineColor: "#000000"
                        });
                      } catch (error) {
                        console.error('Erro ao gerar código de barras:', error);
                      }
                    }
                  }
                  
                  // Imprimir após gerar códigos
                  setTimeout(() => {
                    window.print();
                    window.close();
                  }, 1000);
                }, 500);
              });
            </script>
          </body>
          </html>
        `;

        printWindow.document.write(printHTML);
        printWindow.document.close();
      }
    }, 300);
  };

  const renderLabels = () => {
    const labels = [];
    for (let i = 0; i < quantidade; i++) {
      labels.push(
        <div
          key={i}
          className="label border border-gray-300 rounded p-2 bg-white shadow-sm flex flex-col items-center justify-between"
          style={{
            width: "120px",
            height: "80px",
            minHeight: "80px",
          }}
        >
          <div className="website text-xs font-bold text-gray-900 text-center">
            prazozero.com.br
          </div>
          <div className="barcode flex items-center justify-center flex-1">
            <canvas />
          </div>
          <div className="lote text-xs text-gray-600 text-center">{lote}</div>
        </div>
      );
    }
    return labels;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="w-[85%]">
            Etiquetas para {nomeProduto} - {quantidade} unidades
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex justify-between gap-2 no-print">
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button onClick={handlePrint}>Imprimir Etiquetas</Button>
            </div>
          </div>

          <div
            ref={printRef}
            className="label-container p-4 border rounded-lg bg-gray-50"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
              gap: "16px",
              maxHeight: "60vh",
              overflowY: "auto",
            }}
          >
            {renderLabels()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
