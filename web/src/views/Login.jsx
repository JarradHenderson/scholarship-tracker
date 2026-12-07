import { useState } from 'react';
import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Button } from '@astryxdesign/core/Button';
import { Divider } from '@astryxdesign/core/Divider';
import { FormLayout } from '@astryxdesign/core/FormLayout';
import { CONFIG } from '../lib/config.js';
import { DEMO, login } from '../lib/api.js';
import { Dress, Script } from '../ui.jsx';
import { s } from '../styles.js';

export function Login({ onIn, toast }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const signIn = async (u, p) => {
    try { onIn(await login(u, p)); } catch (e) { toast(e.message, 'error'); }
  };
  return (
    <HStack gap={8} hAlign="center" align="center" wrap="wrap" padding={8} minHeight="100dvh">
      <VStack width="18rem" hAlign="center">
        <Dress id="login-dress" state="approved" size="login" />
      </VStack>
      <Card width="26rem" maxWidth="100%" padding={6} elevation="med">
        <form onSubmit={(e) => { e.preventDefault(); signIn(username, password); }}>
          <VStack gap={4}>
            <VStack gap={1}>
              <Script size="3xl" isAccent>{`${CONFIG.studentName}'s`}</Script>
              <Heading level={1} type="display-2">Scholarship <Text type="inherit" color="accent">Closet</Text></Heading>
              <Text color="secondary">Every application is a dress. Fill the closet, fund the dream.</Text>
            </VStack>
            <FormLayout>
              <TextInput label="Username" value={username} onChange={setUsername} autoComplete="username" isRequired />
              <TextInput label="Password" type="password" value={password} onChange={setPassword} autoComplete="current-password" isRequired={!DEMO} isOptional={DEMO} />
            </FormLayout>
            <Button type="submit" variant="primary" size="lg" label="Sign in" />
            {DEMO && (
              <VStack gap={3}>
                <Divider label="Demo mode. Try it as:" />
                <HStack gap={2} hAlign="center">
                  <Button label={CONFIG.studentName} onClick={() => signIn('hendrix', 'demo')} />
                  <Button label="A parent" onClick={() => signIn('parent', 'demo')} />
                </HStack>
              </VStack>
            )}
          </VStack>
        </form>
      </Card>
    </HStack>
  );
}
