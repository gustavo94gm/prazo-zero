import { ProductWithQuantity, LabelGenerationOptions } from "../types/label";

export function generateLabelPrint(labelData: {
  lote: string;
  quantidade: number;
  nomeProduto: string;
  ean: string;
}) {
  const printWindow = window.open("", "_blank");

  if (printWindow) {
    let labelsHTML = "";
    for (let i = 0; i < labelData.quantidade; i++) {
      labelsHTML += `
        <div class="label">
          <div class="website">prazozero.com.br</div>
          <div class="barcode">
            <canvas id="barcode-${i}"></canvas>
          </div>
          <div class="lote">${labelData.lote}</div>
        </div>
      `;
    }

    const printHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Etiquetas - ${labelData.nomeProduto}</title>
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
            setTimeout(() => {
              for (let i = 0; i < ${labelData.quantidade}; i++) {
                const canvas = document.getElementById('barcode-' + i);
                if (canvas && typeof JsBarcode !== 'undefined') {
                  try {
                    canvas.width = 100;
                    canvas.height = 40;
                    JsBarcode(canvas, "${labelData.lote}", {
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
}

export function generateBulkLabels(
  products: ProductWithQuantity[],
  options?: LabelGenerationOptions
) {
  const printWindow = window.open("", "_blank");

  if (printWindow) {
    let labelsHTML = "";
    let scriptContent = "";

    if (options?.separateByProduct) {
      // Separar por produto - cada produto em uma página
      products.forEach((product, productIndex) => {
        const quantity =
          options?.customQuantities?.[product.id] ||
          product.quantidade_em_estoque ||
          1;

        if (productIndex > 0) {
          labelsHTML += `<div class="page-break"></div>`;
        }

        labelsHTML += `
          <div class="product-section">
            <h3 class="product-title">${product.nome_do_produto} - ${quantity} etiquetas</h3>
            <div class="label-grid">
        `;

        for (let i = 0; i < quantity; i++) {
          labelsHTML += `
            <div class="label">
              <div class="website">prazozero.com.br</div>
              <div class="barcode">
                <canvas id="barcode-${product.id}-${i}"></canvas>
              </div>
              <div class="lote">${product.lote_do_produto}</div>
            </div>
          `;
        }

        labelsHTML += `
            </div>
          </div>
        `;

        // Script para cada produto
        for (let i = 0; i < quantity; i++) {
          scriptContent += `
            try {
              const canvas${product.id}_${i} = document.getElementById('barcode-${product.id}-${i}');
              if (canvas${product.id}_${i} && typeof JsBarcode !== 'undefined') {
                canvas${product.id}_${i}.width = 100;
                canvas${product.id}_${i}.height = 40;
                JsBarcode(canvas${product.id}_${i}, "${product.lote_do_produto}", {
                  format: "CODE128",
                  width: 1,
                  height: 35,
                  displayValue: false,
                  margin: 0,
                  background: "#ffffff",
                  lineColor: "#000000"
                });
              }
            } catch (error) {
              console.error('Erro ao gerar código de barras para produto ${product.id}:', error);
            }
          `;
        }
      });
    } else {
      // Modo contínuo - todas as etiquetas juntas
      products.forEach((product) => {
        const quantity =
          options?.customQuantities?.[product.id] ||
          product.quantidade_em_estoque ||
          1;

        for (let i = 0; i < quantity; i++) {
          labelsHTML += `
            <div class="label">
              <div class="website">prazozero.com.br</div>
              <div class="barcode">
                <canvas id="barcode-${product.id}-${i}"></canvas>
              </div>
              <div class="lote">${product.lote_do_produto}</div>
            </div>
          `;
        }

        // Script para cada produto
        for (let i = 0; i < quantity; i++) {
          scriptContent += `
            try {
              const canvas${product.id}_${i} = document.getElementById('barcode-${product.id}-${i}');
              if (canvas${product.id}_${i} && typeof JsBarcode !== 'undefined') {
                canvas${product.id}_${i}.width = 100;
                canvas${product.id}_${i}.height = 40;
                JsBarcode(canvas${product.id}_${i}, "${product.lote_do_produto}", {
                  format: "CODE128",
                  width: 1,
                  height: 35,
                  displayValue: false,
                  margin: 0,
                  background: "#ffffff",
                  lineColor: "#000000"
                });
              }
            } catch (error) {
              console.error('Erro ao gerar código de barras para produto ${product.id}:', error);
            }
          `;
        }
      });
    }

    const printHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Etiquetas em Lote - ${products.length} produtos</title>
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
          
          .product-section {
            margin-bottom: 20px;
          }
          
          .product-title {
            font-size: 14pt;
            font-weight: bold;
            margin-bottom: 10mm;
            text-align: center;
            color: #333;
            border-bottom: 1px solid #ccc;
            padding-bottom: 5mm;
          }
          
          .page-break {
            page-break-before: always;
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
            
            .product-section {
              break-inside: avoid;
            }
          }
        </style>
        <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js"></script>
      </head>
      <body>
        <div class="container">
          ${options?.separateByProduct ? labelsHTML : `<div class="label-grid">${labelsHTML}</div>`}
        </div>
        
        <script>
          window.addEventListener('load', function() {
            setTimeout(() => {
              ${scriptContent}
              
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
}
