# Shared - Health va deployment infrastructure

In file faghat source-haye Shared inventory document shodeand. Har heading yek source-e mostaghel ast.

## Health / infra entrypoints (non-domain)

## `app/api/health/route.ts`

**Kar chie:**
`app/api/health/route.ts` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `dynamic`, `runtime`, `GET`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `next/server`, `@/lib/db/prisma`, `@/lib/website/maintenance-env`, `@/lib/website/log`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `Dockerfile`

**Kar chie:**
`Dockerfile` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---

## `docker-compose.local-dev.yml`

**Kar chie:**
`docker-compose.local-dev.yml` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---

## `docker-compose.prod.yml`

**Kar chie:**
`docker-compose.prod.yml` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---

## `docker/entrypoint.sh`

**Kar chie:**
`docker/entrypoint.sh` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---

## `deploy/Caddyfile`

**Kar chie:**
`deploy/Caddyfile` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---

## `deploy/deploy-to-vps.sh`

**Kar chie:**
`deploy/deploy-to-vps.sh` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---

## `deploy/deploy-to-vps.ps1`

**Kar chie:**
`deploy/deploy-to-vps.ps1` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---

## `deploy/pack-tarball.sh`

**Kar chie:**
`deploy/pack-tarball.sh` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---

## `deploy/pack-tarball.ps1`

**Kar chie:**
`deploy/pack-tarball.ps1` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---

## `deploy/remote-bootstrap.sh`

**Kar chie:**
`deploy/remote-bootstrap.sh` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---

## `deploy/seed-once.sh`

**Kar chie:**
`deploy/seed-once.sh` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---

## `deploy/seed-rbac-features.sh`

**Kar chie:**
`deploy/seed-rbac-features.sh` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---

## `deploy/vps-pull-redeploy.sh`

**Kar chie:**
`deploy/vps-pull-redeploy.sh` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---

## `deploy/vps-redeploy.sh`

**Kar chie:**
`deploy/vps-redeploy.sh` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---

## `scripts/pull-apply-local.sh`

**Kar chie:**
`scripts/pull-apply-local.sh` contract-e operational-e build, package, deploy, bootstrap, seed, ya redeploy ra define mikonad. In file business feature nist; source/runtime/config ra ba local ya VPS vasl mikonad ta app ba command-e repeatable bala biayad. Environment variable, volume/network, migration/seed order, image/tag, ya remote command-haye an bayad ba ops docs ham-ahng bashand. Config/script ghalat mitone deploy-e incomplete, downtime, DB migration-e nakhaste, ya exposure-e secret besazad. Run kardanesh bayad intentional, dar target-e dorost, va ba check-e exit code/log anjam shavad; in source part-e supply chain-e production ast.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Health / infra entrypoints (non-domain)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Side effect-e operational darad; target/environment-e sahih va exit code/log ra check konid, secret ra commit/log nakonid.

---
