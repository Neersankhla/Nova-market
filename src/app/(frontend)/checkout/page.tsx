import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@/payload.config'
import CheckoutForm from './CheckoutForm'

export default async function CheckoutPage() {
  const cookieStore = await cookies()
  const payload = await getPayload({ config })
  const { user } = await payload.auth({
    headers: new Headers({ Cookie: cookieStore.toString() }),
  })

  if (!user) {
    redirect('/login?redirect=%2Fcheckout')
  }

  return <CheckoutForm />
}
