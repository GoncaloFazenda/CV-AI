import { openapi } from '@cv-ai/contracts/openapi';

export const dynamic = 'force-static';
export function GET() {
  return Response.json(openapi());
}
