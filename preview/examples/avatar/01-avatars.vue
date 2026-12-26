<!-- A picture, or initials while it loads or when there is none; three sizes; a group with a count; a badge for status. -->
<script setup lang="ts">
import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="flex flex-wrap items-center gap-6">
    <Avatar size="sm"><AvatarImage src="/gears-logo.png" alt="Gears" /><AvatarFallback>GE</AvatarFallback></Avatar>
    <Avatar><AvatarImage src="/gears-logo.png" alt="Gears" /><AvatarFallback>GE</AvatarFallback></Avatar>
    <Avatar size="lg"><AvatarImage src="/gears-logo.png" alt="Gears" /><AvatarFallback>GE</AvatarFallback></Avatar>
    <Avatar><AvatarFallback>AL</AvatarFallback></Avatar>
    <Avatar>
      <AvatarFallback>MK</AvatarFallback>
      <AvatarBadge class="bg-success" />
    </Avatar>
    <AvatarGroup>
      <Avatar><AvatarFallback>AL</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>BO</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>CY</AvatarFallback></Avatar>
      <AvatarGroupCount>+4</AvatarGroupCount>
    </AvatarGroup>
  </div>
</template>
