import React from 'react';
import { Image } from 'react-native';

export default function TigerBadge({ size = 64 }: { size?: number }) {
  return (
    <Image
      source={require('../../assets/images/tiger-badge.png')}
      style={{ width: size, height: size }}
      resizeMode="contain"
    />
  );
}
