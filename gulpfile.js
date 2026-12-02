const gulp = require('gulp'),
	gutil = require( 'gulp-util' ),
	fs = require('fs'),
	path = require('path'),
	autoprefixer = require('gulp-autoprefixer'),
	clean = require('gulp-clean'),
	cleanCSS = require('gulp-clean-css'),
	concat = require('gulp-concat'),
	copy = require('gulp-copy'),
	debug = require('gulp-debug'),
	mediaQuery = require('gulp-group-css-media-queries'),
	less = require('gulp-less'),
	uglify = require('gulp-uglify'),
	pug = require('gulp-pug'),
	rename = require('gulp-rename'),
	ttf2woff = require('gulp-ttf2woff'),
	woff2 = require('gulp-ttf2woff2'),
	imagemin = require('gulp-imagemin'),
	ftp = require('vinyl-ftp'),
	zip = require('gulp-zip'),
	exec = require('child_process').exec;

const out = `site/assets/templates/projectsoft/`,
	uni = function(str) {
		let md5 = require('blueimp-md5');
		return md5((new Date()).getTime().toString()).toString().replace(/\s+/g, '');
	},
	base64 = fs.readFileSync(path.join(__dirname, 'src/images/mini100.png')).toString('base64'),
	well = "Wellcom";


/**
 * 
 * Подготовка данных для соединения по FTP с сервером
 * 
 * Содержание файла ftp.json
 * Для работы из дома.
 * 
 * Таск для работы: gulp from_home
 * 

{
	"host": "localhost",
	"user": "ftp_user",
	"password": "ftp_password",
	"parallel": 1,
	"domain": "/path_domain/"
}

 *
 * 
 * При пуше на github отработает действие файла .github/workflows/npm-gulp.yml
 * Репозиторий настроен для работы данного действия.
 * 
 * Настроенные данные в ${{ secrets.***** }} никто не увидит
 * Вы их сами не сможете прочитать. Для этого нужны более глубокие знания.
 * Но изменить их вы можете сами.
 * 
 **/

let data = {};

/**
 * Если файл ftp.json существует
 * Читаем файл и преобразуем в объект
 * 
 * Если нет, то отдаём пустой объект
 **/

fs.stat('ftp.json', function(err, stat) {
	if (err == null) {
		try{
			data = JSON.parse(fs.readFileSync('ftp.json', {encoding: `utf8`}));
		}catch(err){
			data = {};
		}
	} else if (err.code === 'ENOENT') {
		data = {};
	} else {
		data = {};
	}
});

const package = JSON.parse(fs.readFileSync('package.json', {encoding: `utf8`}));
const deb = {
	title: `«${package.debtitle}»`,
	minimal: true,
	verbose: false,
	showFiles: true,
	showCount: false,
};
/**
 * CLEAN
 **/
gulp.task('cleanzip', function () {
	return gulp.src(
			[
				'site/assets/templates/projectsoft/*.zip'
			]
		)
		.pipe(debug(deb))
		.pipe(clean());
});

/**
 * CSS
 * == START ==
**/
gulp.task('less', function () {
	let md = uni();
	return gulp.src(
			[
				'src/less/main.less',
				'src/less/editor.less',
				'src/less/ceiling72.less'
			]
		)
		.pipe(debug(deb))
		.pipe(less(
			{
				modifyVars: {
					'@hash': md
				}
			}
		))
		.pipe(autoprefixer({
			overrideBrowserslist: [
				'last 20 versions'
			]
		}))
		.pipe(mediaQuery())
		.pipe(gulp.dest(out + `css`))
		.pipe(cleanCSS())
		.pipe(rename(
			{
				suffix: '.min'
			}
		))
		.pipe(gulp.dest(out + `css`));
});
/**
 * CSS
 * == END ==
**/

/**
 * JavaScript
 * == START ==
**/
gulp.task('jsMain', function(){
	return gulp.src(
			[
				'src/js/main.js'
			]
		)
		.pipe(debug(deb))
		.pipe(concat('main.js'))
		.pipe(gulp.dest(out + `js`))
		.pipe(uglify())
		.pipe(rename(
			{
				suffix: '.min'
			}
		))
		.pipe(gulp.dest(out + `js`));
});

gulp.task('jsApp', function(){
	// jQuery and plugins
	return gulp.src(
			[
				'bower_components/js-cookie/src/js.cookie.js',
				'bower_components/jquery/dist/jquery.js',
				//'bower_components/fancybox/dist/jquery.fancybox.js',
				"bower_components/fancybox/src/js/core.js",
				"src/js/fancybox.media.js",
				"bower_components/fancybox/src/js/guestures.js",
				"bower_components/fancybox/src/js/slideshow.js",
				"bower_components/fancybox/src/js/fullscreen.js",
				"bower_components/fancybox/src/js/thumbs.js",
				"bower_components/fancybox/src/js/hash.js",
				"bower_components/fancybox/src/js/wheel.js",
				'bower_components/jquery.countdown/dist/jquery.countdown.js',
				'bower_components/jquery.maskedinput/dist/jquery.maskedinput.js',
				'bower_components/slick-carousel/slick/slick.js',
				'bower_components/underscore/underscore.js'
			]
		)
		.pipe(debug(deb))
		.pipe(concat('app.js'))
		.pipe(gulp.dest(out + `js`))
		.pipe(uglify())
		.pipe(rename(
			{
				suffix: '.min'
			}
		))
		.pipe(gulp.dest(out + `js`));
});		
/*.*
*/
/**
 * JavaScript
 * == END ==
**/

/**
 * HTML
 * == START ==
**/
gulp.task('html', function(){
	let md = uni();
	return gulp.src(
			[
				'src/pug/*.pug'
			]
		)
		.pipe(debug(deb))
		.pipe(
			pug({
				client: false,
				doctype: 'html',
				pretty: '\t',
				separator:  '\n',
				data: {
					"base": "[(site_url)]",
					"tem_path" : "/assets/templates/projectsoft",
					"img_path" : "assets/templates/projectsoft/images/",
					"site_name": "[(site_name)]",
					"tpl": out + `html/tpl/`,
					"hash": md,
					"base64": 'data:image/png;base64,' + base64
				}
			})
		)
		.pipe(gulp.dest(out + `html`));
});

gulp.task('htmlTpl', function(){
	let md = uni();
	return gulp.src(
			[
				'src/pug/tpl/*.pug'
			]
		)
		.pipe(debug(deb))
		.pipe(
			pug({
				client: false,
				doctype: 'html',
				pretty: '\t',
				separator:  '\n',
				data: {
					"base": "[(site_url)]",
					"tem_path" : "/assets/templates/projectsoft",
					"img_path" : "assets/templates/projectsoft/images/",
					"site_name": "[(site_name)]",
					"tpl": out + `html/tpl/`,
					"hash": md,
					"base64": 'data:image/png;base64,' + base64
				}
			})
		)
		.pipe(gulp.dest(out + `html/tpl`));
});
/**
 * HTML
 * == END ==
**/

/**
 * FONTS
 * == START ==
**/
gulp.task('ttf2woff', function(){
	return gulp.src(
			[
				'src/fonts/*.ttf'
			]
		)
		.pipe(debug(deb))
		.pipe(
			ttf2woff(
				{
					clone: false
				}
			)
		)
		.pipe(gulp.dest(out + `fonts`));
});

gulp.task('woff2', function(){
	return gulp.src(
			[
				'src/fonts/*.ttf'
			]
		)
		.pipe(debug(deb))
		.pipe(woff2())
		.pipe(gulp.dest(out + `fonts`));
});

gulp.task('copyttf', function(){
	return gulp.src(
			[
				'src/fonts/*.ttf',
			]
		)
		.pipe(debug(deb))
		.pipe(copy(out + 'fonts', {
			prefix: 2
		}));
});

gulp.task('copywoff2', function(){
	return gulp.src(
			[
				'node_modules/noto-color-emoji/src/fonts/*.woff2'
			]
		)
		.pipe(debug(deb))
		.pipe(copy(out + 'fonts', {
			prefix: 4
		}));
});

/**
 * FONTS
 * == END ==
**/

/**
 * MINIFY IMAGES
 * COPY FAVICONS
 * == START ==
**/
gulp.task('imgmin', function(){
	return gulp.src(
			[
				'src/images/*.{gif,jpeg,jpg,png}',
				'src/images/**/*.{gif,jpeg,jpg,png}'
			]
		)
		.pipe(debug(deb))
		.pipe(imagemin())
		.pipe(gulp.dest(out + 'images'))
});

gulp.task('copyfavicon', function(){
	return gulp.src(
			[
				'src/favicon/*.*'
			]
		)
		.pipe(debug(deb))
		.pipe(copy(__dirname + "/site", {
			prefix: 2
		}));
});
/**
 * MINIFY IMAGES
 * COPY FAVICONS
 * == END ==
**/

/**
 * Zip template
 * == START ==
 **/
gulp.task('ziptemplates', function(){
	return gulp.src(
			[
				'site/assets/templates/projectsoft/**'
			]
		)
		.pipe(debug(deb))
		.pipe(zip('projectsoft.zip', {
			prefix: 4
		}))
		.pipe(gulp.dest('site/assets/templates/projectsoft'))
});
/**
 * Zip template
 * == END ==
**/

/**
 * FTP
 * ==START==
**/
gulp.task('ftp', function(cd){
	if(!data.host) {
		return cd();
	}
	data.log = gutil.log;
	var conn = ftp.create(data);

	return gulp.src(
			[
				'site/assets/**'
			],
			{
				buffer: false
			}
		)
		.pipe(debug(deb))
		.pipe(conn.dest( data.domain + '/assets' ));
});
// COMON
gulp.task('ftpComon', function(cd){
	if(!data.host) {
		return cd();
	}
	data.log = gutil.log;
	var conn = ftp.create(data);

	return gulp.src(
			[
				'site/comon/**'
			],
			{
				buffer: false
			}
		)
		.pipe(debug(deb))
		.pipe(conn.dest( data.domain + '/comon' ));
});
/**
 * FTP
 * ==END==
**/

gulp.task(
	'default',
	gulp.series(
		'cleanzip',
		'ttf2woff',
		'woff2',
		'copyttf',
		'copywoff2',
		'less',
		'imgmin',
		'copyfavicon',
		'jsMain',
		'jsApp',
		'html',
		'htmlTpl',
		'ziptemplates',
	)
);

gulp.task(
	'from_home',
	gulp.series(
		'cleanzip',
		'ttf2woff',
		'woff2',
		'copyttf',
		'copywoff2',
		'less',
		'imgmin',
		'copyfavicon',
		'jsMain',
		'jsApp',
		'html',
		'htmlTpl',
		'ziptemplates',
		'ftp',
		'ftpComon',
	)
);
