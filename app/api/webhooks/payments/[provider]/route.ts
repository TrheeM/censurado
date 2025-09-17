import { type NextRequest, NextResponse } from "next/server"
import { paymentWebhookService } from "@/lib/payment-webhooks"

export async function POST(request: NextRequest, { params }: { params: { provider: string } }) {
  try {
    const provider = params.provider
    const body = await request.text()
    const signature =
      request.headers.get("x-signature") ||
      request.headers.get("stripe-signature") ||
      request.headers.get("x-cc-webhook-signature") ||
      ""

    console.log(`[v0] Received webhook from ${provider}`)

    const success = await paymentWebhookService.processWebhook(provider, body, signature)

    if (success) {
      console.log(`[v0] Successfully processed ${provider} webhook`)
      return NextResponse.json({ status: "success" })
    } else {
      console.log(`[v0] Failed to process ${provider} webhook`)
      return NextResponse.json({ error: "Webhook processing failed" }, { status: 400 })
    }
  } catch (error) {
    console.error(`[v0] Webhook error for ${params.provider}:`, error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
