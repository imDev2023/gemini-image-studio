const API_URL = 'http://localhost:3002';

export interface CheckoutSessionResponse {
  sessionId: string;
  url: string;
}

export async function createCheckoutSession(
  userId: string,
  credits: number,
  priceId: string
): Promise<CheckoutSessionResponse> {
  const response = await fetch(`${API_URL}/api/create-checkout-session`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      userId,
      credits,
      priceId,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create checkout session');
  }

  return response.json();
}

export function redirectToCheckout(url: string) {
  window.location.href = url;
}
