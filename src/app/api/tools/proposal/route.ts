import { NextRequest, NextResponse } from 'next/server';
import { generateProposal, successResponse, errorResponse } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clientName, projectType, description, estimatedCost } = body;

    // Validate input
    if (!clientName || !projectType || !description || !estimatedCost) {
      return NextResponse.json(
        errorResponse('Missing required fields'),
        { status: 400 }
      );
    }

    // Generate proposal
    const proposal = generateProposal(clientName, projectType, description, estimatedCost);
    const emailSubject = `Proposal for ${clientName} - ${projectType}`;
    const emailBody = `${proposal}\n\nLet's schedule a free strategy call to finalize scope.`;
    const whatsappMessage = encodeURIComponent(
      `Hi ${clientName}, here is your proposal for ${projectType}. Estimated budget: Rs ${Number(
        estimatedCost
      ).toLocaleString()}. Reply to book the strategy call.`
    );

    const printableHtml = `
      <html>
        <head><title>Proposal - ${clientName}</title></head>
        <body style="font-family: Arial, sans-serif; line-height:1.6; padding:32px;">
          <h1>MASA Coders Proposal</h1>
          <p><strong>Client:</strong> ${clientName}</p>
          <p><strong>Project:</strong> ${projectType}</p>
          <pre style="white-space: pre-wrap;">${proposal}</pre>
        </body>
      </html>
    `;

    return NextResponse.json(
      successResponse(
        {
          proposal,
          emailSubject,
          emailBody,
          whatsappLink: `https://wa.me/?text=${whatsappMessage}`,
          printableHtml,
          generatedAt: new Date().toISOString(),
        },
        'Proposal generated'
      ),
      { status: 200 }
    );
  } catch (error) {
    console.error('Proposal error:', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: 500 }
    );
  }
}
