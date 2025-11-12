// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{SystemTime, UNIX_EPOCH};

use tauri::{
  menu::{Menu, MenuItem},
  tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
  Listener as _, LogicalPosition, LogicalSize, Manager as _, WebviewUrl,
};

#[tauri::command]
fn greet() -> String {
  let now = SystemTime::now();
  let epoch_ms = now.duration_since(UNIX_EPOCH).unwrap().as_millis();
  format!("Hello world from Rust! Current epoch: {epoch_ms}")
}

// const JS_CODE: &str = include_str!("../../../build/script/inject.user.js");

pub(crate) const WIDTH: f64 = 1300.;
pub(crate) const HEIGHT: f64 = 900.;
pub(crate) const NAV_HEIGHT: f64 = 40.;
pub(crate) const ACTION_WIDTH: f64 = WIDTH * 0.3;

struct AppState {
  quitting: AtomicBool,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  let mut builder = tauri::Builder::default()
    .plugin(tauri_plugin_autostart::Builder::new().build())
    .plugin(tauri_plugin_opener::init())
    .plugin(tauri_plugin_store::Builder::new().build())
    .plugin(tauri_plugin_log::Builder::new().build())
    .plugin(tauri_plugin_http::init());

  builder = builder.manage(AppState {
    quitting: AtomicBool::new(false),
  });

  #[cfg(desktop)]
  {
    builder = builder.plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
      use tauri::Manager;

      if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.set_focus();
      }
    }));
  }

  builder = builder
    .invoke_handler(tauri::generate_handler![greet])
    .setup(move |app| {
      // #[cfg(desktop)]
      // {
      //     let _ = app.handle().plugin(tauri_plugin_window_state::Builder::default().build());
      //     let _ = app.handle().save_window_state(StateFlags::all());
      // }
      let app_handle = app.handle().clone();
      let _ = app.listen("force-exit", move |_event| {
        let state = app_handle.state::<AppState>();
        state.quitting.store(true, Ordering::SeqCst);
        if let Some(window) = app_handle.get_window("main") {
          let _ = window.close();
        } else {
          app_handle.exit(0);
        }
      });

      let window = tauri::window::WindowBuilder::new(app, "main")
        .inner_size(WIDTH, HEIGHT)
        .min_inner_size(WIDTH, HEIGHT)
        // .max_inner_size(WIDTH, HEIGHT)
        .title("抖音助手")
        .build()?;

      window.add_child(
        tauri::webview::WebviewBuilder::new("nav_area", WebviewUrl::App("/nav".into())),
        LogicalPosition::new(0., 0.),
        LogicalSize::new(WIDTH - ACTION_WIDTH, NAV_HEIGHT),
      )?;

      window.add_child(
        tauri::webview::WebviewBuilder::new(
          "display_area",
          WebviewUrl::External("https://www.douyin.com".parse().unwrap()),
        )
        // .initialization_script_for_all_frames(JS_CODE)
        // .initialization_script(JS_CODE),
        LogicalPosition::new(0., NAV_HEIGHT),
        LogicalSize::new(WIDTH - ACTION_WIDTH, HEIGHT - NAV_HEIGHT),
      )?;

      window.add_child(
        tauri::webview::WebviewBuilder::new("action_area", WebviewUrl::App(Default::default())),
        LogicalPosition::new(WIDTH - ACTION_WIDTH, 0.),
        LogicalSize::new(ACTION_WIDTH, HEIGHT),
      )?;

      let quit_item = MenuItem::with_id(app, "quit", "退出", true, None::<&str>)?;
      let show_item = MenuItem::with_id(app, "show", "显示", true, None::<&str>)?;
      let menu = Menu::with_items(app, &[&show_item, &quit_item])?;

      TrayIconBuilder::new()
        .icon(app.default_window_icon().unwrap().clone())
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(move |app, event| match event.id.as_ref() {
          "show" => {
            if let Some(window) = app.get_window("main") {
              let _ = window.show();
              let _ = window.set_focus();
            }
          }
          "quit" => {
            let state = app.state::<AppState>();
            state.quitting.store(true, Ordering::SeqCst);
            if let Some(window) = app.get_window("main") {
              let _ = window.close();
            } else {
              app.exit(0);
            }
          }
          _ => {}
        })
        .on_tray_icon_event(|tray, event| {
          if let TrayIconEvent::Click {
            button: MouseButton::Left,
            button_state: MouseButtonState::Up,
            ..
          } = event
          {
            let app = tray.app_handle();
            if let Some(window) = app.get_window("main") {
              let _ = window.show();
              let _ = window.set_focus();
            }
          }
        })
        .build(app)?;

      Ok(())
    });

  builder
    .on_window_event(move |window, event| match event {
      tauri::WindowEvent::CloseRequested { api, .. } => {
        let is_quitting = window.state::<AppState>().quitting.load(Ordering::SeqCst);
        if !is_quitting {
          let _ = window.hide(); // 隐藏窗口
          api.prevent_close(); // 阻止关闭
        }
      }
      tauri::WindowEvent::Resized(size) => {
        let size = size.to_logical::<f64>(window.scale_factor().unwrap());
        let left_width = size.width - ACTION_WIDTH;
        let height = size.height - NAV_HEIGHT;
        if let Some(webview) = window.get_webview("nav_area") {
          let _ = webview.set_size(LogicalSize::new(left_width, NAV_HEIGHT));
          let _ = webview.set_position(LogicalPosition::new(0., 0.));
        }
        if let Some(webview) = window.get_webview("display_area") {
          let _ = webview.set_size(LogicalSize::new(left_width, height));
          let _ = webview.set_position(LogicalPosition::new(0., NAV_HEIGHT));
        }
        if let Some(webview) = window.get_webview("action_area") {
          let _ = webview.set_size(LogicalSize::new(ACTION_WIDTH, size.height));
          let _ = webview.set_position(LogicalPosition::new(left_width, 0.));
        }
      }
      _ => {}
    })
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
