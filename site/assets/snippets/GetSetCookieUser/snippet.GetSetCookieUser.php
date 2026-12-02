<?php
if (!defined('MODX_BASE_PATH')) die('What are you doing? Get out of here!');

$get_modx = evo();

if (!class_exists('CookieUser')):
	class CookieUser {
		/**
		 * Конструктор
		 */
		public function __construct(){}
		 /**
		  * Проверка HTTPS
		  */
		public function is_https() {
		 	return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (isset($_SERVER['SERVER_PORT']) && $_SERVER['SERVER_PORT'] == 443);
		}
		/**
		 * Вернуть доменное имя
		 */
		public function get_domain() {
			return $_SERVER['HTTP_HOST'] ?? '';
		}
		/**
		 * Установить куку
		 */
		public function cookie_set(string $name, string $value, array $options = []) {
			$defaults = [
				'expires'  => 0,
				'path'     => '/',
				'domain'   => $this->get_domain(),
				'secure'   => $this->is_https(),
				'httponly' => true,
			];
			$opts = array_merge($defaults, $options);
			setcookie($name, $value, $opts);
			$_COOKIE[$name] = $value;
			return $this;
		}
		/**
		 * Получить значение куки
		 */
		public function cookie_get(string $name, $default = null) {
			return $_COOKIE[$name] ?? $default;
		}
		/**
		 * Удалить куку
		 */
		public function cookie_delete(string $name, array $options = []) {
			$defaults = [
				'expires'  => time() - 3600,
				'path'     => '/',
				'domain'   => $this->get_domain(),
				'secure'   => $this->is_https(),
				'httponly' => true,
			];
			$opts = array_merge($defaults, $options);
			$opts['expires'] = time() - 3600;
			setcookie($name, '', $opts);
			unset($_COOKIE[$name]);
			return $this;
		}
	}
endif;

// Создаём объект
$GetSetCookie = new CookieUser();

// Количество дней
$days = 7;

// Определяем время
$expires = time() + ($days * 86400);

// Получаем значения кук. true или false
$cancel_policy = $GetSetCookie->cookie_get('cancel_policy') === 'true';
$accept_policy = $GetSetCookie->cookie_get('accept_policy') === 'true';

// Переменная вывода. Пустая строка.
$banner_html = '';

if ($accept_policy):
	// Политика принята: берём содержимое чанка `accept_policy`
	$banner_html .= $get_modx->getChunk('accept_policy');
	// Удаляем cancel_policy и устанавливаем `accept_policy`
	$GetSetCookie->cookie_delete('cancel_policy')->cookie_set('accept_policy', 'true', array(
		'expires'  => $expires,
	));
else:
	if ($cancel_policy):
		// Пользователь отказался: берём содержимое чанка `cancel_policy`
		$banner_html .= $get_modx->getChunk('cancel_policy');
		// Устанавливаем `cancel_policy`
		$GetSetCookie->cookie_set('cancel_policy', 'true', array(
			'expires'  => $expires,
		));
	else:
		// Выбор не сделан: берём содержимое чанка `default_policy`
		$banner_html .= $get_modx->getChunk('default_policy');
	endif;
endif;

return $banner_html;
