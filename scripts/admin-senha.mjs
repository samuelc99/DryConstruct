/**
 * Gera o hash da senha do painel ADD.
 *
 *   npm run admin:senha -- "minha senha forte"
 *
 * Copie o resultado para a variável ADMIN_PASSWORD_HASH (na Vercel ou no .env.local).
 * Também imprime um ADMIN_SESSION_SECRET aleatório, caso ainda não tenha um.
 */
import { randomBytes, scryptSync } from 'node:crypto';

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error('Use: npm run admin:senha -- "sua senha"  (mínimo 10 caracteres)');
  process.exit(1);
}
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64);
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt.toString('hex')}:${hash.toString('hex')}`);
console.log(`ADMIN_SESSION_SECRET=${randomBytes(32).toString('hex')}`);
