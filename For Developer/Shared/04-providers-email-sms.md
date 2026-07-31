# Shared - Email va SMS provider

In file faghat source-haye Shared inventory document shodeand. Har heading yek source-e mostaghel ast.

## Providers - email

## `lib/providers/email/index.ts`

**Kar chie:**
`index.ts` bakhshi az abstraction-e email delivery ast. Provider layer contract-e send/result/error ra az notification/auth business logic joda mikonad ta environment console ya SMTP ra entekhab konad va credentials dar page/action pakhsh nashavad. File selection/cache, type, ya transport implementation ra handle mikonad; caller faghat interface-e standard ra seda miznad. Error-e typed be dispatcher komak mikonad retry/failure policy-e dorost dashte bashad. Chon email side effect-e external ast, from address, environment variable, timeout, va logging-e safe mohem-and; payload ya secret-e hassas nabayad expose shavad.

**Tabe va export haye asli:**
Export-haye sarih: `getEmailProvider`, `resetEmailProviderCache`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - email` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `./console`, `./smtp`, `./types`.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/email/types.ts`

**Kar chie:**
`types.ts` bakhshi az abstraction-e email delivery ast. Provider layer contract-e send/result/error ra az notification/auth business logic joda mikonad ta environment console ya SMTP ra entekhab konad va credentials dar page/action pakhsh nashavad. File selection/cache, type, ya transport implementation ra handle mikonad; caller faghat interface-e standard ra seda miznad. Error-e typed be dispatcher komak mikonad retry/failure policy-e dorost dashte bashad. Chon email side effect-e external ast, from address, environment variable, timeout, va logging-e safe mohem-and; payload ya secret-e hassas nabayad expose shavad.

**Tabe va export haye asli:**
Export-haye sarih: `SendEmailParams`, `SendEmailResult`, `EmailProvider`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - email` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/email/console.ts`

**Kar chie:**
`console.ts` bakhshi az abstraction-e email delivery ast. Provider layer contract-e send/result/error ra az notification/auth business logic joda mikonad ta environment console ya SMTP ra entekhab konad va credentials dar page/action pakhsh nashavad. File selection/cache, type, ya transport implementation ra handle mikonad; caller faghat interface-e standard ra seda miznad. Error-e typed be dispatcher komak mikonad retry/failure policy-e dorost dashte bashad. Chon email side effect-e external ast, from address, environment variable, timeout, va logging-e safe mohem-and; payload ya secret-e hassas nabayad expose shavad.

**Tabe va export haye asli:**
Export-haye sarih: `consoleEmailProvider`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - email` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `./types`.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/email/smtp.ts`

**Kar chie:**
`smtp.ts` bakhshi az abstraction-e email delivery ast. Provider layer contract-e send/result/error ra az notification/auth business logic joda mikonad ta environment console ya SMTP ra entekhab konad va credentials dar page/action pakhsh nashavad. File selection/cache, type, ya transport implementation ra handle mikonad; caller faghat interface-e standard ra seda miznad. Error-e typed be dispatcher komak mikonad retry/failure policy-e dorost dashte bashad. Chon email side effect-e external ast, from address, environment variable, timeout, va logging-e safe mohem-and; payload ya secret-e hassas nabayad expose shavad.

**Tabe va export haye asli:**
Export-haye sarih: `EmailProviderError`, `createSmtpEmailProvider`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - email` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `nodemailer`, `./types`.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## Providers - SMS

## `lib/providers/sms/index.ts`

**Kar chie:**
`index.ts` bakhshi az adapter-e SMS ast ke Auth OTP va Notifications ra az vendor-e specific joda mikonad. Contract-e send/result/error, environment selection, va fallback markazi mishavad ta domain service be jaye HTTP/credential detail faghat `SmsProvider` ra seda bezanad. File implementation-e console, IPPanel, MeliPayamak, config, ya OTP/legacy transport ra contain mikonad va behavior-e delivery ra shape midahad. SMS hazine va security darad: recipient, template, timeout, duplicate-send, credential, va error handling bayad ehtiyat shavad. Taghir config/fallback mostaghim login OTP va notification delivery ra asar midahad.

**Tabe va export haye asli:**
Export-haye sarih: `SmsProviderId`, `SmsProviderSelection`, `getSmsProvider`, `getSmsProviderSelection`, `resetSmsProviderCache`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - SMS` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `./console`, `./fallback`, `./ippanel`, `./melipayamak`, `./types`.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/sms/types.ts`

**Kar chie:**
`types.ts` bakhshi az adapter-e SMS ast ke Auth OTP va Notifications ra az vendor-e specific joda mikonad. Contract-e send/result/error, environment selection, va fallback markazi mishavad ta domain service be jaye HTTP/credential detail faghat `SmsProvider` ra seda bezanad. File implementation-e console, IPPanel, MeliPayamak, config, ya OTP/legacy transport ra contain mikonad va behavior-e delivery ra shape midahad. SMS hazine va security darad: recipient, template, timeout, duplicate-send, credential, va error handling bayad ehtiyat shavad. Taghir config/fallback mostaghim login OTP va notification delivery ra asar midahad.

**Tabe va export haye asli:**
Export-haye sarih: `SendSmsParams`, `SendSmsResult`, `SmsProvider`, `SmsProviderError`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - SMS` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/sms/console.ts`

**Kar chie:**
`console.ts` bakhshi az adapter-e SMS ast ke Auth OTP va Notifications ra az vendor-e specific joda mikonad. Contract-e send/result/error, environment selection, va fallback markazi mishavad ta domain service be jaye HTTP/credential detail faghat `SmsProvider` ra seda bezanad. File implementation-e console, IPPanel, MeliPayamak, config, ya OTP/legacy transport ra contain mikonad va behavior-e delivery ra shape midahad. SMS hazine va security darad: recipient, template, timeout, duplicate-send, credential, va error handling bayad ehtiyat shavad. Taghir config/fallback mostaghim login OTP va notification delivery ra asar midahad.

**Tabe va export haye asli:**
Export-haye sarih: `consoleSmsProvider`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - SMS` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `./types`.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/sms/fallback.ts`

**Kar chie:**
`fallback.ts` bakhshi az adapter-e SMS ast ke Auth OTP va Notifications ra az vendor-e specific joda mikonad. Contract-e send/result/error, environment selection, va fallback markazi mishavad ta domain service be jaye HTTP/credential detail faghat `SmsProvider` ra seda bezanad. File implementation-e console, IPPanel, MeliPayamak, config, ya OTP/legacy transport ra contain mikonad va behavior-e delivery ra shape midahad. SMS hazine va security darad: recipient, template, timeout, duplicate-send, credential, va error handling bayad ehtiyat shavad. Taghir config/fallback mostaghim login OTP va notification delivery ra asar midahad.

**Tabe va export haye asli:**
Export-haye sarih: `createFallbackSmsProvider`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - SMS` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `./types`.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/sms/ippanel.ts`

**Kar chie:**
`ippanel.ts` bakhshi az adapter-e SMS ast ke Auth OTP va Notifications ra az vendor-e specific joda mikonad. Contract-e send/result/error, environment selection, va fallback markazi mishavad ta domain service be jaye HTTP/credential detail faghat `SmsProvider` ra seda bezanad. File implementation-e console, IPPanel, MeliPayamak, config, ya OTP/legacy transport ra contain mikonad va behavior-e delivery ra shape midahad. SMS hazine va security darad: recipient, template, timeout, duplicate-send, credential, va error handling bayad ehtiyat shavad. Taghir config/fallback mostaghim login OTP va notification delivery ra asar midahad.

**Tabe va export haye asli:**
Export-haye sarih: `createIppanelProvider`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - SMS` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `./types`.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/sms/melipayamak.ts`

**Kar chie:**
`melipayamak.ts` bakhshi az adapter-e SMS ast ke Auth OTP va Notifications ra az vendor-e specific joda mikonad. Contract-e send/result/error, environment selection, va fallback markazi mishavad ta domain service be jaye HTTP/credential detail faghat `SmsProvider` ra seda bezanad. File implementation-e console, IPPanel, MeliPayamak, config, ya OTP/legacy transport ra contain mikonad va behavior-e delivery ra shape midahad. SMS hazine va security darad: recipient, template, timeout, duplicate-send, credential, va error handling bayad ehtiyat shavad. Taghir config/fallback mostaghim login OTP va notification delivery ra asar midahad.

**Tabe va export haye asli:**
Export-haye sarih: `createMelipayamakProvider`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - SMS` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `node:https`, `./melipayamak-config`, `./types`.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/sms/melipayamak-config.ts`

**Kar chie:**
`melipayamak-config.ts` bakhshi az adapter-e SMS ast ke Auth OTP va Notifications ra az vendor-e specific joda mikonad. Contract-e send/result/error, environment selection, va fallback markazi mishavad ta domain service be jaye HTTP/credential detail faghat `SmsProvider` ra seda bezanad. File implementation-e console, IPPanel, MeliPayamak, config, ya OTP/legacy transport ra contain mikonad va behavior-e delivery ra shape midahad. SMS hazine va security darad: recipient, template, timeout, duplicate-send, credential, va error handling bayad ehtiyat shavad. Taghir config/fallback mostaghim login OTP va notification delivery ra asar midahad.

**Tabe va export haye asli:**
Export-haye sarih: `resolveMelipayamakConsoleToken`, `resolveMelipayamakPanelCredentials`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - SMS` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/sms/melipayamak-otp.ts`

**Kar chie:**
`melipayamak-otp.ts` bakhshi az adapter-e SMS ast ke Auth OTP va Notifications ra az vendor-e specific joda mikonad. Contract-e send/result/error, environment selection, va fallback markazi mishavad ta domain service be jaye HTTP/credential detail faghat `SmsProvider` ra seda bezanad. File implementation-e console, IPPanel, MeliPayamak, config, ya OTP/legacy transport ra contain mikonad va behavior-e delivery ra shape midahad. SMS hazine va security darad: recipient, template, timeout, duplicate-send, credential, va error handling bayad ehtiyat shavad. Taghir config/fallback mostaghim login OTP va notification delivery ra asar midahad.

**Tabe va export haye asli:**
Export-haye sarih: `resolveOtpTemplateIdFromEnv`, `sendMelipayamakOtp`, `deliverMelipayamakOtp`, `isMelipayamakDedicatedOtpConfigured`, `isMelipayamakOtpConsoleConfigured`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - SMS` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `node:crypto`, `node:https`, `./melipayamak-config`, `./melipayamak-legacy-rest`, `./types`.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/sms/melipayamak-legacy-rest.ts`

**Kar chie:**
`melipayamak-legacy-rest.ts` bakhshi az adapter-e SMS ast ke Auth OTP va Notifications ra az vendor-e specific joda mikonad. Contract-e send/result/error, environment selection, va fallback markazi mishavad ta domain service be jaye HTTP/credential detail faghat `SmsProvider` ra seda bezanad. File implementation-e console, IPPanel, MeliPayamak, config, ya OTP/legacy transport ra contain mikonad va behavior-e delivery ra shape midahad. SMS hazine va security darad: recipient, template, timeout, duplicate-send, credential, va error handling bayad ehtiyat shavad. Taghir config/fallback mostaghim login OTP va notification delivery ra asar midahad.

**Tabe va export haye asli:**
Export-haye sarih: `sendLegacyBaseServiceNumber`, `sendLegacyPanelOtp`, `isMelipayamakLegacyRestConfigured`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - SMS` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `node:https`, `./melipayamak-config`, `./types`.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---
