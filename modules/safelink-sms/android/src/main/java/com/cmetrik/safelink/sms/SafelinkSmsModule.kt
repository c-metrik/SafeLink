package com.cmetrik.safelink.sms
import android.telephony.ServiceState
import android.provider.Settings
import android.telephony.TelephonyManager
import android.Manifest
import android.content.pm.PackageManager
import android.telephony.SmsManager
import android.app.Activity
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Handler
import android.os.Looper
import androidx.core.content.ContextCompat
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.UUID

class SafelinkSmsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SafelinkSms")
    Events("onSmsSubmitted")

    AsyncFunction("isSmsSupported") {
      val context = appContext.reactContext
        ?: throw IllegalStateException("Android context unavailable")

      val telephonyManager =
        context.getSystemService(TelephonyManager::class.java)

      telephonyManager?.isSmsCapable == true
      }

    AsyncFunction("isAirplaneModeEnabled") {
      val context = appContext.reactContext
        ?: throw IllegalStateException("Android context unavailable")

      Settings.Global.getInt(
        context.contentResolver,
        Settings.Global.AIRPLANE_MODE_ON,
        0
      ) == 1
    }

    AsyncFunction("getCellularStatus") {
      val context = appContext.reactContext
        ?: throw IllegalStateException("Android context unavailable")

      val telephonyManager =
        context.getSystemService(TelephonyManager::class.java)

      if (android.os.Build.VERSION.SDK_INT < 26) {
        return@AsyncFunction "unknown"
      }

      try {
        when (telephonyManager?.serviceState?.state) {
          ServiceState.STATE_IN_SERVICE -> "available"
          ServiceState.STATE_OUT_OF_SERVICE -> "unavailable"
          ServiceState.STATE_EMERGENCY_ONLY -> "emergency_only"
          ServiceState.STATE_POWER_OFF -> "disabled"
          else -> "unknown"
        }
      } catch (e: SecurityException) { "unknown" }
    }

    AsyncFunction("sendSMS") {
      phoneNumber: String, message: String, operationId: String, promise: Promise ->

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

      val action = "${context.packageName}.SMS_SENT.${UUID.randomUUID()}"

      val intent = Intent(action).setPackage(context.packageName)

      val sentIntent = PendingIntent.getBroadcast(
        context,
        0,
        intent,
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_ONE_SHOT
      )

      val handler = Handler(Looper.getMainLooper())

      handler.post {
        var completed = false

        lateinit var receiver: BroadcastReceiver
        lateinit var timeout: Runnable

        fun finish(status: String) {
          if (completed) return

          completed = true

          handler.removeCallbacks(timeout)
          context.unregisterReceiver(receiver)
          sentIntent.cancel()

          promise.resolve(status)
        }

        receiver = object : BroadcastReceiver() {
          override fun onReceive(context: Context, intent: Intent) {
            if (resultCode == Activity.RESULT_OK) {
              finish("sent")
            } else {
              finish("failed")
            }
          }
        }

        timeout = Runnable {
          finish("unknown")
        }

        try {
          ContextCompat.registerReceiver(
            context,
            receiver,
            IntentFilter(action),
            ContextCompat.RECEIVER_NOT_EXPORTED
          )
        } catch (e: Exception) {
          sentIntent.cancel()
          promise.reject("SMS_RECEIVER_ERROR", e.message, e)
          return@post
        }

        handler.postDelayed(timeout, 60_000L)

        try {
          smsManager.sendTextMessage(
            phoneNumber,
            null,
            message,
            sentIntent,
            null
          )
        } catch (e: Exception) {
          finish("failed")
          return@post
        }

        sendEvent(
          "onSmsSubmitted",
          mapOf("operationId" to operationId)
        )
      }
    }
  }
}