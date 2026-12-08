package com.cmetrik.safelink.sms

import android.Manifest
import android.content.pm.PackageManager
import android.telephony.SmsManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class SafelinkSmsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SafelinkSms")

    AsyncFunction("isSmsSupported") {
      val context = appContext.reactContext
        ?: throw IllegalStateException("Android context unavailable")

      context.packageManager.hasSystemFeature(
        PackageManager.FEATURE_TELEPHONY_MESSAGING
      )
    }

    AsyncFunction("sendSMS") { phoneNumber: String, message: String ->
      val context = appContext.reactContext
        ?: throw IllegalStateException("Android context unavailable")

      if (context.checkSelfPermission(Manifest.permission.SEND_SMS)
          != PackageManager.PERMISSION_GRANTED) {
        throw SecurityException("SMS permission not granted")
      }

      require(phoneNumber.isNotBlank()) {
        "Phone number cannot be empty"
      }

      require(message.isNotBlank()) {
        "Message cannot be empty"
      }

      val smsManager = if (android.os.Build.VERSION.SDK_INT >= 31) {
        context.getSystemService(SmsManager::class.java)
      } else {
        @Suppress("DEPRECATION")
        SmsManager.getDefault()
      } ?: throw IllegalStateException("SMS service unavailable")

      val parts = smsManager.divideMessage(message)

      if (parts.size == 1) {
        smsManager.sendTextMessage(
          phoneNumber,
          null,
          message,
          null,
          null
        )
      } else {
        smsManager.sendMultipartTextMessage(
          phoneNumber,
          null,
          parts,
          null,
          null
        )
      }

      true
    }
  }
}