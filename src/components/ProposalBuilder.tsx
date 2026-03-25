'use client';

import { FormEvent, useState } from 'react';

type ProposalResponse = {
  proposal: string;
  emailSubject: string;
  emailBody: string;
  whatsappLink: string;
  printableHtml: string;
};

export default function ProposalBuilder() {
  const [clientName, setClientName] = useState('');
  const [projectType, setProjectType] = useState('Web Application');
  const [description, setDescription] = useState('');
  const [estimatedCost, setEstimatedCost] = useState('100000');
  const [proposalData, setProposalData] = useState<ProposalResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('/api/tools/proposal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName,
          projectType,
          description,
          estimatedCost: Number(estimatedCost),
        }),
      });

      const data = await response.json();
      setProposalData(data.data);
    } finally {
      setIsLoading(false);
    }
  };

  const downloadPdfViaPrint = () => {
    if (!proposalData) return;
    const popup = window.open('', '_blank');
    if (!popup) return;
    popup.document.write(proposalData.printableHtml);
    popup.document.close();
    popup.focus();
    popup.print();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-secondary bg-primary p-6">
        <h2 className="text-2xl font-bold text-white">Auto Proposal Generator</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <input value={clientName} onChange={(e) => setClientName(e.target.value)} required placeholder="Client Name" className="rounded border border-secondary bg-secondary px-4 py-3 text-white" />
          <input value={projectType} onChange={(e) => setProjectType(e.target.value)} required placeholder="Project Type" className="rounded border border-secondary bg-secondary px-4 py-3 text-white" />
        </div>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={5} placeholder="Project description" className="w-full rounded border border-secondary bg-secondary px-4 py-3 text-white" />
        <input value={estimatedCost} onChange={(e) => setEstimatedCost(e.target.value)} required type="number" min={0} className="w-full rounded border border-secondary bg-secondary px-4 py-3 text-white" />
        <button disabled={isLoading} className="w-full rounded bg-accent px-4 py-3 font-semibold text-white hover:bg-green-600 disabled:opacity-50">
          {isLoading ? 'Generating...' : 'Generate Proposal'}
        </button>
      </form>

      {proposalData && (
        <div className="space-y-4 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-6">
          <pre className="whitespace-pre-wrap text-sm text-gray-100">{proposalData.proposal}</pre>
          <div className="grid gap-3 md:grid-cols-3">
            <a
              href={`mailto:?subject=${encodeURIComponent(proposalData.emailSubject)}&body=${encodeURIComponent(proposalData.emailBody)}`}
              className="rounded border border-secondary bg-primary px-3 py-2 text-center text-sm font-semibold text-white"
            >
              Send by Email
            </a>
            <a href={proposalData.whatsappLink} target="_blank" className="rounded border border-secondary bg-primary px-3 py-2 text-center text-sm font-semibold text-white">
              Share on WhatsApp
            </a>
            <button onClick={downloadPdfViaPrint} className="rounded border border-secondary bg-primary px-3 py-2 text-sm font-semibold text-white">
              Download PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
