import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';

class AppAvatarImage extends StatelessWidget {
  final String? imageUrl;
  final double? width;
  final double? height;
  final BoxFit fit;
  final Widget? fallback;

  const AppAvatarImage({
    super.key,
    required this.imageUrl,
    this.width,
    this.height,
    this.fit = BoxFit.cover,
    this.fallback,
  });

  @override
  Widget build(BuildContext context) {
    if (imageUrl == null || imageUrl!.trim().isEmpty) {
      return fallback ?? const Icon(Icons.person);
    }

    final url = imageUrl!.trim();

    // Check for base64 data URL (e.g. from local device upload)
    if (url.startsWith('data:image') && url.contains(',')) {
      try {
        final commaIdx = url.indexOf(',');
        final base64Data = url.substring(commaIdx + 1);
        final Uint8List bytes = base64Decode(base64Data);
        return Image.memory(
          bytes,
          width: width,
          height: height,
          fit: fit,
          errorBuilder: (context, error, stackTrace) => fallback ?? const Icon(Icons.person),
        );
      } catch (e) {
        debugPrint('AppAvatarImage: failed to decode base64 data: $e');
        return fallback ?? const Icon(Icons.person);
      }
    }

    // Standard HTTP / HTTPS / Blob URL
    return Image.network(
      url,
      width: width,
      height: height,
      fit: fit,
      errorBuilder: (context, error, stackTrace) => fallback ?? const Icon(Icons.person),
    );
  }
}

