import { NextResponse } from 'next/server';
import { advisorService } from '@/core/services/AdvisorService';

export async function POST(request: Request) {
  try {
    const { message, model: customModel, stream = true } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ success: false, error: 'Valid message string is required' }, { status: 400 });
    }

    if (!stream) {
      const result = await advisorService.handleNonStreamingChat(message, customModel);
      return NextResponse.json(result);
    }

    return advisorService.createStreamingChatResponse(message, customModel);
  } catch (error) {
    console.error('API Advisor POST error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
