import { Section, Text } from '@react-email/components';
import { EmailLayout } from './components/EmailLayout';
import { EmailHero } from './components/EmailHero';
import { EmailPill } from './components/EmailPill';
import { EmailHeading } from './components/EmailHeading';
import { EmailButton } from './components/Button';
import { EmailDivider } from './components/GoldDivider';
import { EmailInfoCard } from './components/EmailInfoCard';
import { EMAIL_ASSETS, FONT_STACK, COLORS } from './components/constants';

/**
 * PLANTILLA 4: Cambio de Correo Electrónico
 * Banner: «Su identidad, siempre protegida»
 * Botón: «Confirmar nuevo correo» ({{ .ConfirmationURL }})
 */
export default function ChangeEmail() {
  return (
    <EmailLayout preview="Confirme su nueva dirección de correo en Legado Docente">
      <EmailHero
        src={EMAIL_ASSETS.banners.changeEmail}
        alt="Su identidad, siempre protegida. Confirme su nueva dirección de correo y mantenga segura su cuenta."
      />

      <Section className="body-pad" style={{ padding: '36px 36px 36px 36px' }}>
        <EmailPill
          iconSrc={EMAIL_ASSETS.icons.pillMail}
          label="CAMBIO DE CORREO"
        />

        <EmailHeading normalText="Confirme su nuevo" highlightText="correo." />

        <Text
          style={{
            margin: '0 0 28px 0',
            fontSize: '16px',
            fontWeight: 400,
            fontFamily: FONT_STACK,
            color: COLORS.textMuted,
            lineHeight: '1.6',
            textAlign: 'left',
          }}
        >
          Recibimos una solicitud para cambiar la dirección de correo asociada a su
          cuenta. Verifique el cambio para mantener su acceso actualizado.
        </Text>

        <EmailButton href="{{ .ConfirmationURL }}">
          Confirmar nuevo correo
        </EmailButton>

        <EmailDivider />

        <EmailInfoCard
          iconSrc={EMAIL_ASSETS.icons.infoShield}
          title="Protección de su identidad"
          description="Este proceso verifica que el cambio de correo fue solicitado por usted. Así mantenemos su cuenta segura, su información protegida y su acceso siempre actualizado."
        />
      </Section>
    </EmailLayout>
  );
}
