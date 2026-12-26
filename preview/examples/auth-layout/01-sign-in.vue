<!-- One card in the middle with the brand above it: sign-in, setup, a password change. `above` goes over the card (a notice), `footer` under it. Shown here in a ScaledFrame. -->
<script setup lang="ts">
import {
  Alert, AlertDescription, AuthLayout, Button, Input, ScaledFrame
} from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="h-[520px] overflow-hidden rounded-xl ring-1 ring-border">
    <ScaledFrame :width="1100">
      <AuthLayout title="Sign in" subtitle="To Gears Studio on gears.example.com" brand="Gears" logo="/gears-logo.png">
        <template #above>
          <Alert variant="info"><AlertDescription>The server restarts at 22:00 for an update.</AlertDescription></Alert>
        </template>
        <form class="grid gap-4" @submit.prevent>
          <div class="grid gap-2"><label for="example-user" class="text-sm font-medium">User name</label><Input id="example-user" autocomplete="username" /></div>
          <div class="grid gap-2"><label for="example-password" class="text-sm font-medium">Password</label><Input id="example-password" type="password" autocomplete="current-password" /></div>
          <Button type="submit" class="w-full">Sign in</Button>
        </form>
        <template #footer>Forgot your password? Ask an administrator.</template>
      </AuthLayout>
    </ScaledFrame>
  </div>
</template>
