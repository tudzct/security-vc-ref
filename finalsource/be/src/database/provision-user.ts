import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { hash } from 'bcrypt';
import { createDataSource } from './data-source';
import { User } from '../modules/users/user.entity';

async function provision(): Promise<void> {
  let hidden = false;
  const output = new Writable({ write(chunk: Buffer, _encoding, callback) {
    if (!hidden) process.stdout.write(chunk);
    callback();
  } });
  const input = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
  const source = createDataSource();
  try {
    const email = await input.question('Email: ');
    const fullName = await input.question('Full name: ');
    process.stdout.write('Password (hidden): ');
    hidden = true;
    const password = await input.question('');
    hidden = false;
    process.stdout.write('\n');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !fullName || fullName.length > 255 || !password) {
      throw new Error('Invalid account input');
    }
    await source.initialize();
    const users = source.getRepository(User);
    if (await users.existsBy({ email })) throw new Error('Account already exists');
    await users.save(users.create({ email, fullName, passwordHash: await hash(password, 10) }));
    console.log('Account created.');
  } finally {
    input.close();
    if (source.isInitialized) await source.destroy();
  }
}

void provision().catch(() => { console.error('Account provisioning failed; verify input and database readiness.'); process.exitCode = 1; });
