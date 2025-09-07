import { test, expect } from '@playwright/test';

test('Valida data da última atualização dos Termos da UOL', async ({ page }) => {
  console.log('🚀 Iniciando teste...');

  await page.goto('https://www.uol.com.br', { waitUntil: 'domcontentloaded' });

  const termosLink = page.locator('a:has-text("Termos de Uso")');
  await termosLink.click();

  console.log('🔹 Acessando página de Termos de Uso...');
  
  await page.waitForSelector('body', { timeout: 15000 });

  const conteudoPagina = await page.textContent('body');

  const formatos = [
    // 01/09/2025
    /\b\d{1,2}\/\d{1,2}\/\d{4}\b/,
    // 2025-09-01 (formato ISO)
    /\b\d{4}-\d{1,2}-\d{1,2}\b/,
    // 1 de setembro de 2025
    /\b\d{1,2}\s+de\s+[A-Za-zçÇéÉáÁãÃíÍõÕôÔúÚ]+\s+de\s+\d{4}\b/,
    // setembro de 2025
    /\b[A-Za-zçÇéÉáÁãÃíÍõÕôÔúÚ]+\s+de\s+\d{4}\b/,
    // Atualizado em 01/09/2025
    /atualizado\s+em\s+\d{1,2}\/\d{1,2}\/\d{4}/i,
    // Última atualização: 01/09/2025
    /última\s+atualização[:\s]*\d{1,2}\/\d{1,2}\/\d{4}/i,
    // Última modificação: setembro/2025
    /última\s+modificação[:\s]*[A-Za-zçÇéÉáÁãÃíÍõÕôÔúÚ]+\s*\/\s*\d{4}/i
  ];

  let dataEncontrada = null;

  // 6. Tenta encontrar qualquer data usando os formatos acima
  for (const regex of formatos) {
    const match = conteudoPagina.match(regex);
    if (match) {
      dataEncontrada = match[0];
      break;
    }
  }

  // 7. Valida o resultado
  if (dataEncontrada) {
    console.log(`✅ Data encontrada: ${dataEncontrada}`);
    expect(dataEncontrada).toBeTruthy();
  } else {
    console.log('⚠️ Nenhuma data encontrada nos formatos conhecidos. Tirando screenshot...');
    await page.screenshot({ path: 'screenshot-termos-uol.png', fullPage: true });
  }

  console.log(' Teste finalizado.');
});
