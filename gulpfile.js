"use strict"

const {src, dest} = require("gulp");
const gulp = require("gulp");
const gulpBeautify = require("gulp-beautify");
const gulpStrip = require("gulp-strip-css-comments");
const gulpRename = require("gulp-rename");
const sass = require("gulp-sass")(require("sass"))
const gulpUglify = require("gulp-uglify");
const gulpPlumber = require("gulp-plumber");
const panini = require("panini");
const gulpImagemin = require("gulp-imagemin");
const gulpDel = require("del");
const gulpPug = require("gulp-pug");
const gulpRigger = require("gulp-rigger");
const notify = require("gulp-notify");
const browserSync = require("browser-sync").create();
const autoPrefixer = require("gulp-autoprefixer");
const sourcemaps = require('gulp-sourcemaps');


// PROJECT PATHS
const srcPath = "src/";
const distPath = "dist/";

// BUILD
const path = {

    //COMPILE TO
    build: {
        html: distPath,
        pug: distPath,
        css: distPath + "assets/styles/css",
        js: distPath + "assets/js",
        images: distPath + "assets/img",
        fonts: distPath + "assets/fonts",
    },

    //COMPILE FROM
    src: {
        html: srcPath + "*.html",
        pug: srcPath + "pug/*.pug",
        scss: srcPath + "assets/styles/scss/*.+(sass|scss)",
        css: srcPath + "assets/styles/css/*.css",
        js: srcPath + "assets/js/**/*.js",
        images: srcPath + "assets/img/**/*.{jpeg,png,svg,gif,jpg,webp,ico}",
        fonts: srcPath + "assets/fonts/**/*.{eot,woff,woff2,ttf,svg}"
    },

    // WATCHER
    watch: {
        html: srcPath + "**/*.html",
        pug: srcPath + "pug/**/*.pug",
        scss: srcPath + "assets/styles/scss/**/*.+(sass|scss)",
        css: srcPath + "assets/styles/css/**/*.css",
        js: srcPath + "assets/js/**/*.js",
        images: srcPath + "assets/img/**/*.{jpeg,png,svg,gif,jpg,webp,ico}",
        fonts: srcPath + "assets/fonts/**/*.{eot,woff,woff2,ttf,svg}"
    },

    //CLEANER
    clean: "./" + distPath
};

// SERVER
function serve(){
    browserSync.init({
        server: {
            baseDir: "./" + distPath
        }
    });
};

// HTML
function html () {
    panini.refresh()
    return gulp.src(path.src.html, {base: srcPath})
    .pipe(gulpPlumber())
    .pipe(panini({
        root:srcPath,
        layouts: srcPath + "tpl/layouts/",
        partials:srcPath + "tpl/partials/"
    }))
    .pipe(gulpBeautify.html({ indent_size: 4 }))
    .pipe(dest(path.build.html))
    .pipe(browserSync.reload({stream: true}))
};


// PUG
function pug () {
    return gulp.src(path.src.pug)
    .pipe(gulpPlumber())
    .pipe(gulpPug({
        pretty: true
    }))
    .pipe(gulpBeautify.html({ 
        indent_size: 4,
    }))
    .pipe(dest(path.build.pug))
    .pipe(browserSync.reload({stream: true}))
};


// SASS/SCSS
function scss() {
    return gulp.src(path.src.scss)
    .pipe(sourcemaps.init())
    .pipe(gulpPlumber({
        errorHandler: function(err) {
            notify.onError({
                title:"SCSS Error",
                message:"Error: <%= error.message %>"
            })(err);
            this.emit('end');
        }
    }))
    .pipe(sass({outputStyle: 'compressed'}).on('error', sass.logError))
    .pipe(gulpStrip())
    .pipe(autoPrefixer({
        cascade: false
    }))
    .pipe(gulpRename({
        suffix:".min",
        extname: ".css"
    }))
    .pipe(sourcemaps.write())
    .pipe(dest(path.build.css))
    .pipe(browserSync.reload({stream: true}))
};


//JS
function js () {
    return gulp.src(path.src.js)
    .pipe(sourcemaps.init())
    .pipe(gulpPlumber({
        errorHandler: function(err) {
            notify.onError({
                title:"JS Error",
                message:"Error: <%= error.message %>"
            })(err);
            this.emit('end');
        }
    }))
    .pipe(gulpRigger())
    .pipe(dest(path.build.js))
    .pipe(gulpUglify())
    .pipe(gulpRename({
        suffix: ".min",
        extname: ".js"
    }))
    .pipe(sourcemaps.write())
    .pipe(dest(path.build.js))
    .pipe(browserSync.reload({stream: true}))
};


//IMAGES
function images () {
    return gulp.src(path.src.images)
    .pipe(gulpImagemin([
        gulpImagemin.gifsicle({interlaced: true}),
        gulpImagemin.mozjpeg({quality: 75, progressive: true}),
        gulpImagemin.optipng({optimizationLevel: 5}),
        gulpImagemin.svgo({
            plugins: [
                {removeViewBox: true},
                {cleanupIDs: true}
            ]
        })
    ]))
    .pipe(dest(path.build.images))
    .pipe(browserSync.reload({stream: true}))
};


//FONTS
function fonts() {
    return gulp.src(path.src.fonts)
    .pipe(dest(path.build.fonts))
    .pipe(browserSync.reload({stream: true}))
};

//CLEANER
function clean() {
    return gulpDel(path.clean)
};

function watchFiles(){
    gulp.watch([path.watch.html], html)
    gulp.watch([path.watch.pug], pug)
    gulp.watch([path.watch.scss], scss)
    gulp.watch([path.watch.js], js)
    gulp.watch([path.watch.images], images)
    gulp.watch([path.watch.fonts], fonts)
};

//run tasks
const build = gulp.series(clean, gulp.parallel(html,pug,scss,js,images,fonts));
const watch = gulp.parallel(build, watchFiles, serve);

exports.html = html
exports.pug = pug
exports.scss = scss
exports.js = js
exports.images = images
exports.fonts = fonts
exports.clean = clean
exports.build = build
exports.watch = watch
exports.default = watch