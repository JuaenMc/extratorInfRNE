import { jsPDF } from 'jspdf';
import { PdfTemplate, ProcessRecord } from '../types';

function formatTodayBR(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function interpolateTemplateText(
  raw: string,
  process: ProcessRecord
): string {
  const fullName = `${process.nome} ${process.sobrenome}`.trim();
  return raw
    .replace(/\{\{nome\}\}/g, fullName)
    .replace(/\{\{ci\}\}/g, process.numeroCI || 'Não informado')
    .replace(/\{\{cpf\}\}/g, process.cpf || 'Em emissão')
    .replace(/\{\{endereco\}\}/g, process.enderecoSP || 'São Paulo - SP')
    .replace(/\{\{pai\}\}/g, process.nomePai || 'Não declarado')
    .replace(/\{\{mae\}\}/g, process.nomeMae || 'Não declarada')
    .replace(/\{\{dataEntrada\}\}/g, process.dataEntrada || formatTodayBR())
    .replace(/\{\{data\}\}/g, formatTodayBR());
}

export function generateClientKitPdf(
  process: ProcessRecord,
  templates: PdfTemplate[],
  singleTemplate?: PdfTemplate
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const fullName = `${process.nome} ${process.sobrenome}`.trim();
  const docsToRender = singleTemplate
    ? [singleTemplate]
    : templates.filter((t) =>
        process.usarHipossuficiencia ? true : t.id !== 'tpl-hipossuficiencia'
      );

  docsToRender.forEach((tpl, index) => {
    if (index > 0) {
      doc.addPage();
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('MINISTÉRIO DA JUSTIÇA E SEGURANÇA PÚBLICA', 105, 22, { align: 'center' });
    doc.setFontSize(10);
    doc.text('POLÍCIA FEDERAL — DELEGACIA DE POLÍCIA DE IMIGRAÇÃO (DELEMIG/SP)', 105, 28, {
      align: 'center',
    });

    doc.setLineWidth(0.4);
    doc.line(20, 33, 190, 33);

    doc.setFontSize(14);
    doc.text(tpl.title.toUpperCase(), 105, 46, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Protocolo SISMIGRA: ${process.protocoloSismigra}`, 20, 58);
    doc.text(`Serviço: ${process.servico}`, 140, 58);

    doc.setFontSize(11);
    const body = interpolateTemplateText(tpl.bodyText, process);
    const wrapped = doc.splitTextToSize(body, 170);
    doc.text(wrapped, 20, 74);

    doc.setFontSize(10);
    doc.text('DADOS DO REQUERENTE', 20, 118);
    doc.line(20, 120, 190, 120);

    const rows: [string, string][] = [
      ['Nome Completo:', fullName],
      ['Cédula de Identidade (BO):', process.numeroCI],
      ['CPF:', process.cpf || 'Em emissão'],
      ['Data de Nascimento:', process.dataNascimento],
      ['Estado Civil:', process.estadoCivil],
      ['Filiação (Pai):', process.nomePai],
      ['Filiação (Mãe):', process.nomeMae],
      ['Entrada no Brasil:', `${process.dataEntrada} (${process.cidadeFronteira})`],
      ['Endereço em SP:', process.enderecoSP],
      ['Telefone / WhatsApp:', process.telefone],
    ];

    let y = 128;
    rows.forEach(([label, val]) => {
      doc.setFont('helvetica', 'bold');
      doc.text(label, 20, y);
      doc.setFont('helvetica', 'normal');
      doc.text(val, 72, y);
      y += 8;
    });

    doc.setFontSize(10);
    doc.text(
      'Declaro, sob as penas da lei (Art. 299 do Código Penal), que as informações acima são verdadeiras.',
      20,
      222
    );

    doc.text(`São Paulo - SP, ${formatTodayBR()}`, 20, 238);

    doc.line(45, 260, 165, 260);
    doc.setFont('helvetica', 'bold');
    doc.text(fullName.toUpperCase(), 105, 266, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`CI: ${process.numeroCI} · Assinatura do Declarante`, 105, 271, {
      align: 'center',
    });

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Gerado por MercosulDocs · Modelo v${tpl.version} · LGPD Compliance`,
      105,
      286,
      { align: 'center' }
    );
    doc.setTextColor(0, 0, 0);
  });

  const safeSlug = fullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  const fileName = singleTemplate
    ? `${singleTemplate.id}_${safeSlug}_v${singleTemplate.version}.pdf`
    : `kit_declaracoes_pf_${safeSlug}.pdf`;
  doc.save(fileName);
}
