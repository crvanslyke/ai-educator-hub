/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'

interface MagicLinkEmailProps {
  siteName: string
  confirmationUrl: string
  token?: string
}

export const MagicLinkEmail = ({
  siteName,
  confirmationUrl,
  token,
}: MagicLinkEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your sign-in code for {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Sign in to {siteName}</Heading>

        {token && (
          <>
            <Text style={text}>
              Enter this 6-digit code on the sign-in page:
            </Text>
            <Section style={codeContainer}>
              <Text style={codeStyle}>{token}</Text>
            </Section>
            <Hr style={divider} />
            <Text style={textSmall}>
              Or click the button below to sign in directly:
            </Text>
          </>
        )}

        {!token && (
          <Text style={text}>
            Click the button below to sign in to {siteName}. This link will
            expire shortly.
          </Text>
        )}

        <Button style={button} href={confirmationUrl}>
          Sign In to the Learning Lab
        </Button>

        <Text style={footer}>
          If you didn't request this, you can safely ignore this email.
          Need help? Contact craig@AIGoesToCollege.com
        </Text>
      </Container>
    </Body>
  </Html>
)

export default MagicLinkEmail

const main = { backgroundColor: '#ffffff', fontFamily: 'Inter, Arial, sans-serif' }
const container = { padding: '20px 25px' }
const h1 = {
  fontSize: '22px',
  fontWeight: 'bold' as const,
  color: '#1B2A4A',
  margin: '0 0 20px',
}
const text = {
  fontSize: '14px',
  color: '#55575d',
  lineHeight: '1.5',
  margin: '0 0 20px',
}
const textSmall = {
  fontSize: '13px',
  color: '#6b7280',
  lineHeight: '1.5',
  margin: '0 0 16px',
}
const codeContainer = {
  background: '#f5f3ee',
  borderRadius: '8px',
  padding: '16px',
  textAlign: 'center' as const,
  margin: '0 0 20px',
}
const codeStyle = {
  fontFamily: 'Courier, monospace',
  fontSize: '32px',
  fontWeight: 'bold' as const,
  letterSpacing: '6px',
  color: '#1B2A4A',
  margin: '0',
}
const divider = {
  borderColor: '#e5e7eb',
  margin: '20px 0',
}
const button = {
  backgroundColor: '#1B2A4A',
  color: '#f7f5f0',
  fontSize: '14px',
  borderRadius: '8px',
  padding: '12px 20px',
  textDecoration: 'none',
}
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
