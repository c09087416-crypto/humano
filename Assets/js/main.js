var host = location.host;
var baseurl = 'http://' + host + '/portal_docente/';

$(function () {
    $('.loader-overlay').remove();
    $('.loader-overlay').parent().remove();
    $('section').css('opacity', '1');
    getMessagesCount();
})

$(document).on('click', '#btn-solicitud-becas-login', async () => {
    var redirect = $('#btn-solicitud-becas-login').data('redirect');
    await $.ajax({
        type: 'post',
        url: '/APIPortalUGB/LoginBecas',
        success: (data) => {
            window.location = redirect + data;
            //alert(redirect + data);
        }
    });
})

function PopupCenter(url, title, w, h) {
    // Fixes dual-screen position                         Most browsers      Firefox
    var dualScreenLeft = window.screenLeft != undefined ? window.screenLeft : window.screenX;
    var dualScreenTop = window.screenTop != undefined ? window.screenTop : window.screenY;

    var width = window.innerWidth ? window.innerWidth : document.documentElement.clientWidth ? document.documentElement.clientWidth : screen.width;
    var height = window.innerHeight ? window.innerHeight : document.documentElement.clientHeight ? document.documentElement.clientHeight : screen.height;

    var left = ((width / 2) - (w / 2)) + dualScreenLeft;
    var top = ((height / 2) - (h / 2)) + dualScreenTop;
    var newWindow = window.open(url, title, 'scrollbars=yes, width=' + w + ', height=' + h + ', top=' + top + ', left=' + left);

    // Puts focus on the newWindow
    if (window.focus) {
        newWindow.focus();
    }
}

Date.prototype.addDays = function(days) {
    var date = new Date(this.valueOf());
    date.setDate(date.getDate() + days);
    return date;
}

function formatoMoneda(numero) {
    numero += '';
    x = numero.split('.');
    x1 = x[0];
    x2 = x.length > 1 ? '.' + x[1] : '';
    var rgx = /(\d+)(\d{3})/;
    while (rgx.test(x1)) {
        x1 = x1.replace(rgx, '$1' + ',' + '$2');
    }
    return x1 + x2;
}

$(function () {

    function reposition() {

        var modal = $(this),
            dialog = modal.find('.modal-dialog');

        modal.css('display', 'block');
        dialog.css("margin-top", Math.max(0, ($(window).height() - dialog.height()) / 2));
    }
    $('.modal').on('show.bs.modal', reposition);
    $(window).on('resize', function () {
        $('.modal:visible').each(reposition);
    });
});

$(document).ready(function () {
    $("body").on('click', 'button', function () {        
        if ($(this).data('ajax') === undefined) return;
        if ($(this).data('ajax') !== true) return;

        var form = $(this).closest("form");
        var buttons = $("button", form);
        var button = $(this);
        var url = form.attr('action');

        if (button.data('confirm') !== undefined) {
            if (button.data('confirm') === '') {
                if (!confirm('¿Esta seguro de realizar esta acción?')) return false;
            }
            else {
                if (!confirm(button.data('confirm'))) return false;
            }
        }

        if (button.data('delete') !== undefined) {
            if (button.data('delete') === true) {
                url = button.data('url');
            }
        } else {
            if (!form.valid()) {
                return false;
            }
        }

        $(this).addClass('ladda-button');
        var l = Ladda.create(this);
        form.ajaxSubmit({
            dataType: 'JSON',
            type: 'POST',
            url: url,
            beforeSend: function () {               
                l.start();
            },
            success: function (r) {
                l.stop();
                if (r.response) {
                    if (!button.data('reset') !== undefined) {
                        if (button.data('reset')) form.reset();
                    }
                    else {
                        form.find('input:file').val('');
                    }
                }

                if (r.message != '') {
                    // Mostrar mensaje 
                    if (r.message != null) {
                        UIkit.notify({
                            message: r.message,
                            timeout: 2000,
                            pos: 'top-right'
                        });
                    }
                }           
                // Ejecutar funciones
                if (r.function !== null) {
                    setTimeout(r.function, 0);
                }
                // Redireccionar
                if (r.href !== null) {
                    if (r.href === 'self') window.location.reload(true);
                    else window.location.href = r.href;
                }
            },
            error: function (jqXHR, textStatus, errorThrown) {
                l.remove();
                UIkit.notify({
                    message: errorThrown + ' | --' + textStatus,
                    timeout: 2000,
                    pos: 'top-right'
                });
                console.log(errorThrown + ' | --' + textStatus);
            }
        });
        return false;
    })
})

jQuery.fn.reset = function () {
    $("input:password,input:file,input:text,textarea", $(this)).val('');
    $("input:checkbox:checked", $(this)).click();
    $("select").each(function () {
        $(this).val($("option:first", $(this)).val());
    })
};

function getMessagesCount() {
    $.ajax({
        url: '/Consultas/Status/',
        type: 'get',
        success: function (data) {
            var Header = data.Header;
            var Detail = data.Detail;
            var total = 0;
            $.each(Header, function (i, value) {
                total += value.Total;
            });
            $('#link-consultas span').html(total);
        }
    });
};

/* ============================================================
 * Layout Script
    =========================================================== */
var $logopanel = $('.logopanel');
var $topbar = $('.topbar');
var $sidebar = $('.sidebar');
var $sidebarFooter = $('.sidebar-footer');

/****  Initiation of Main Functions  ****/
$(document).ready(function () {
    handleboxedLayout();
    setTimeout(function () {
        handleboxedLayout();
    }, 100);
    if ($('body').hasClass('sidebar-hover')) sidebarHover();

    $('[data-toggle]').on('click', function (event) {
        event.preventDefault();
        var toggleLayout = $(this).data('toggle');
        if (toggleLayout === 'sidebar-behaviour') toggleSidebar();
        if (toggleLayout === 'submenu') toggleSubmenuHover();
        if (toggleLayout === 'sidebar-collapsed') collapsedSidebar();
        if (toggleLayout === 'sidebar-top') toggleSidebarTop();
        if (toggleLayout === 'sidebar-hover') toggleSidebarHover();
        if (toggleLayout === 'boxed') toggleboxedLayout();
        if (toggleLayout === 'topbar') toggleTopbar();
    });

});

/****  Resize Event Functions  ****/
$(window).resize(function () {
    setTimeout(function () {
        handleboxedLayout();
    }, 100);
});

/* ==========================================================*/
/* LAYOUTS API                                                */
/* ========================================================= */

/* Create Sidebar Fixed */
function handleSidebarFixed() {
    // removeSidebarHover();
    $('#switch-sidebar').prop('checked', true);
    $('#switch-submenu').prop('checked', false);
    $.removeCookie('submenu-hover');
    if ($('body').hasClass('sidebar-top')) {
        $('body').removeClass('fixed-topbar').addClass('fixed-topbar');
        $.removeCookie('fluid-topbar');
        $('#switch-topbar').prop('checked', true);
    }
    $('body').removeClass('fixed-sidebar').addClass('fixed-sidebar');
    $('.sidebar').height('');
    handleboxedLayout();
    if (!$('body').hasClass('sidebar-collapsed')) removeSubmenuHover();
    createSideScroll();
    $.removeCookie('fluid-sidebar');
    $.cookie('fixed-sidebar', 1);
}

/* Create Sidebar Fluid / Remove Sidebar Fixed */
function handleSidebarFluid() {
    $('#switch-sidebar').prop('checked', false);
    if ($('body').hasClass('sidebar-hover')) {
        removeSidebarHover();
        $('#switch-sidebar-hover').prop('checked', false);
    }
    $('body').removeClass('fixed-sidebar');
    handleboxedLayout();
    destroySideScroll();
    $.removeCookie('fixed-sidebar');
    $.cookie('fluid-sidebar', 1);
    $.cookie('fluid-sidebar', 1);
}

/* Toggle Sidebar Fixed / Fluid */
function toggleSidebar() {
    if ($('body').hasClass('fixed-sidebar')) handleSidebarFluid();
    else handleSidebarFixed();
}

/* Create Sidebar on Top */
function createSidebarTop() {
    $('#switch-sidebar-top').prop('checked', true);
    removeSidebarHover();
    $('body').removeClass('sidebar-collapsed');
    $.removeCookie('sidebar-collapsed');
    $('body').removeClass('sidebar-top').addClass('sidebar-top');
    $('.main-content').css('margin-left', '').css('margin-right', '');
    $('.topbar').css('left', '').css('right', '');
    if ($('body').hasClass('fixed-sidebar') && !$('body').hasClass('fixed-topbar')) {
        $('body').removeClass('fixed-topbar').addClass('fixed-topbar');
        $.removeCookie('fluid-topbar');
        $('#switch-topbar').prop('checked', true);
    }
    $('.sidebar').height('');
    destroySideScroll();
    $('#switch-sidebar-hover').prop('checked', false);
    handleboxedLayout();
    $.cookie('sidebar-top', 1);
    $.removeCookie('sidebar-hover');
}

/* Remove Sidebar on Top */
function removeSidebarTop() {
    $('#switch-sidebar-top').prop('checked', false);
    $('body').removeClass('sidebar-top');
    createSideScroll();
    $('#switch-sidebar-top').prop('checked', false);
    $.removeCookie('sidebar-top');
    handleboxedLayout();
}

/* Toggle Sidebar on Top */
function toggleSidebarTop() {
    if ($('body').hasClass('sidebar-top')) removeSidebarTop();
    else createSidebarTop();
}

/* Create Sidebar only visible on Hover */
function createSidebarHover() {
    $('body').addClass('sidebar-hover');
    $('body').removeClass('fixed-sidebar').addClass('fixed-sidebar');
    $('.main-content').css('margin-left', '').css('margin-right', '');
    $('.topbar').css('left', '').css('right', '');
    $('body').removeClass('sidebar-top');
    removeSubmenuHover();
    removeBoxedLayout();
    removeCollapsedSidebar();
    sidebarHover();
    handleSidebarFixed();
    $('#switch-sidebar-hover').prop('checked', true);
    $('#switch-sidebar').prop('checked', true);
    $('#switch-sidebar-top').prop('checked', false);
    $('#switch-boxed').prop('checked', false);
    $.removeCookie('fluid-topbar');
    $.removeCookie('sidebar-top');
    $.cookie('sidebar-hover', 1);
}

/* Remove Sidebar on Hover */
function removeSidebarHover() {
    $('#switch-sidebar-hover').prop('checked', false);
    $('body').removeClass('sidebar-hover');
    if (!$('body').hasClass('boxed')) $('.sidebar, .sidebar-footer').attr('style', '');
    $('.logopanel2').remove();
    $.removeCookie('sidebar-hover');
}

/* Toggle Sidebar on Top */
function toggleSidebarHover() {
    if ($('body').hasClass('sidebar-hover')) removeSidebarHover();
    else createSidebarHover();
}

/* Create Sidebar Submenu visible on Hover */
function createSubmenuHover() {
    removeSidebarHover();
    removeSidebarTop();
    handleSidebarFluid();
    $('#switch-submenu-hover').prop('checked', true);
    $('body').addClass('submenu-hover');
    $('.nav-sidebar .children').css('display', '');
    $.cookie('submenu-hover', 1);
    $('#switch-sidebar').prop('checked', false);
}

/* Remove Submenu on Hover */
function removeSubmenuHover() {
    $('#switch-submenu-hover').prop('checked', false);
    $('body').removeClass('submenu-hover');
    $('.nav-sidebar .nav-parent.active .children').css('display', 'block');
    $.removeCookie('submenu-hover');
}

/* Toggle Submenu on Hover */
function toggleSubmenuHover() {
    if ($('body').hasClass('submenu-hover')) removeSubmenuHover();
    else createSubmenuHover();
}

/* Create Topbar Fixed */
function handleTopbarFixed() {
    $('#switch-topbar').prop('checked', true);
    $('body').removeClass('fixed-topbar').addClass('fixed-topbar');
    $.removeCookie('fluid-topbar');
}

/* Create Topbar Fluid / Remove Topbar Fixed */
function handleTopbarFluid() {
    $('#switch-topbar').prop('checked', false);
    $('body').removeClass('fixed-topbar');
    if ($('body').hasClass('sidebar-top') && $('body').hasClass('fixed-sidebar')) {
        $('body').removeClass('fixed-sidebar');
        $('#switch-sidebar').prop('checked', false);
    }
    $.cookie('fluid-topbar', 1);
}

/* Toggle Topbar Fixed / Fluid */
function toggleTopbar() {
    if ($('body').hasClass('fixed-topbar')) handleTopbarFluid();
    else handleTopbarFixed();
}

/* Adjust margin of content for boxed layout */
function handleboxedLayout() {
    if ($('body').hasClass('builder-admin')) return;
    $logopanel.css('left', '').css('right', '');
    $topbar.css('width', '');
    $sidebar.css('margin-left', '').css('margin-right', '');
    $sidebarFooter.css('left', '').css('right', '');
    if ($('body').hasClass('boxed')) {
        windowWidth = $(window).width();
        windowHeight = $(window).height();
        $('.page-content').height('');
        pageContentHeight = $('.page-content').height();
        var container = 1200;
        var margin = (windowWidth - 1200) / 2;
        if (!$('body').hasClass('sidebar-top') && windowWidth > 1220) {
            if (!$('body').hasClass('fixed-sidebar')) {
                if (pageContentHeight < $(document).height()) {
                    setTimeout(function () {
                        $('.page-content').height($(document).height());
                    }, 100);
                }
            }
            else {
                if (pageContentHeight < windowHeight) {
                    $('.page-content').height(windowHeight);
                }
            }
            $logopanel.css('left', margin);
            if ($('body').hasClass('sidebar-collapsed')) {
                $topbar.css('width', 1200);
            }
            else {
                topbarWidth = (1200 - $sidebarWidth);
                if ($('body').hasClass('fixed-sidebar')) {
                    $sidebar.css('margin-left', margin);
                    $('.topbar').css('width', topbarWidth);
                }
                $sidebarFooter.css('left', margin);
                if ($('body').hasClass('sidebar-light')) {
                    $topbar.css('width', 960);
                }
                else {
                    $topbar.css('width', topbarWidth);
                }

            }

            $.backstretch(["../assets/global/images/gallery/bg1.jpg", "../assets/global/images/gallery/bg2.jpg", "../assets/global/images/gallery/bg3.jpg", "../assets/global/images/gallery/bg4.jpg"],
                { duration: 4000, fade: 600 });
        }
        else {
            $('.backstretch').remove();
        }

    }
}

/* Create Boxed Layout */
function createBoxedLayout() {
    removeSidebarHover();
    $('body').addClass('boxed');
    handleboxedLayout();
    $('#switch-boxed').prop('checked', true);
    $.cookie('boxed-layout', 1);
}

/* Remove boxed layout */
function removeBoxedLayout() {
    if ($('body').hasClass('boxed')) {
        $('body').removeClass('boxed');
        $logopanel.css('left', '').css('right', '');
        $topbar.css('width', '');
        $sidebar.css('margin-left', '').css('margin-right', '');
        $sidebarFooter.css('left', '').css('right', '');
        $.removeCookie('boxed-layout');
        $('#switch-boxed').prop('checked', false);
        $.backstretch("destroy");
    }
}

function toggleboxedLayout() {
    if ($('body').hasClass('boxed')) removeBoxedLayout();
    else createBoxedLayout();
}

/* Toggle Sidebar Collapsed */
function collapsedSidebar() {
    if ($body.css('position') !== 'relative') {
        if (!$body.hasClass('sidebar-collapsed')) createCollapsedSidebar();
        else removeCollapsedSidebar();
    } else {
        if ($body.hasClass('sidebar-show')) $body.removeClass('sidebar-show');
        else $body.addClass('sidebar-show');
    }
    handleboxedLayout();
}

function createCollapsedSidebar() {
    $body.addClass('sidebar-collapsed');
    $('.sidebar').css('width', '').resizable().resizable('destroy');
    $('.nav-sidebar ul').attr('style', '');
    $(this).addClass('menu-collapsed');
    destroySideScroll();
    $('#switch-sidebar').prop('checked');
    $.cookie('sidebar-collapsed', 1);
}

function removeCollapsedSidebar() {
    $body.removeClass('sidebar-collapsed');
    if (!$body.hasClass('submenu-hover')) $('.nav-sidebar li.active ul').css({
        display: 'block'
    });
    $(this).removeClass('menu-collapsed');
    if ($body.hasClass('sidebar-light') && !$body.hasClass('sidebar-fixed')) {
        $('.sidebar').height('');
    }
    createSideScroll();
    $.removeCookie('sidebar-collapsed');
}

/* Reset to Default Style, remove all cookie and custom layouts */
function resetStyle() {
    $('#reset-style').on('click', function (event) {
        event.preventDefault();
        removeBoxedLayout();
        removeSidebarTop();
        removeSidebarHover();
        removeSubmenuHover();
        removeCollapsedSidebar();
        $.removeCookie('main-color');
        $.removeCookie('main-name');
        $.removeCookie('theme');
        $.removeCookie('bg-name');
        $.removeCookie('bg-color');
        $.removeCookie('submenu-hover');
        $.removeCookie('sidebar-collapsed');
        $.removeCookie('boxed-layout');
        $.removeCookie('sidebar-hover');
        $.removeCookie('main-color', { path: '/' });
        $.removeCookie('main-name', { path: '/' });
        $.removeCookie('theme', { path: '/' });
        $.removeCookie('bg-name', { path: '/' });
        $.removeCookie('bg-color', { path: '/' });
        $.removeCookie('boxed-layout', { path: '/' });
        $.removeCookie('sidebar-hover', { path: '/' });
        $('body').removeClass(function (index, css) {
            return (css.match(/(^|\s)bg-\S+/g) || []).join(' ');
        });
        $('body').removeClass(function (index, css) {
            return (css.match(/(^|\s)color-\S+/g) || []).join(' ');
        });
        $('body').removeClass(function (index, css) {
            return (css.match(/(^|\s)theme-\S+/g) || []).join(' ');
        });
        $('body').addClass('theme-sdtl').addClass('color-default');
        $('.builder .theme-color').removeClass('active');
        $('.theme-color').each(function () {
            if ($(this).data('color') === '#319DB5') $(this).addClass('active');
        });
        $('.builder .theme').removeClass('active');
        $('.builder .theme-default').addClass('active');
        $('.builder .sp-replacer').removeClass('active');
    });
}

/******************** END LAYOUT API  ************************/
/* ========================================================= */


/* ==========================================================*/
/* ******************FUNCIONES GLOBALES***********************/
/* ========================================================= */

function genNoty(position, container, content, style, timemili, confir, typo = null) {
//typo = null
    if (style === 'topbar') {
        $('.notif_pos_top').fadeOut(300);
        $('.notif_pos_all').fadeOut(300, function () {
            setTimeout(function () {
                $('.notif_pos_top_bottom').fadeIn(300);
            }, 300);
        });
        container = '.page-content';
        position = 'top';
    }
    if (style === 'panel') {
        $('.notif_pos_top_bottom').fadeOut(300);
        $('.notif_pos_all').fadeOut(300, function () {
            setTimeout(function () {
                $('.notif_pos_top').fadeIn(300);
                $('.notif_container .notification').removeClass('active');
                $('.notif_container .top.left.notification').addClass('active');
            }, 300);
        });

        container = '.panel-notif';
        position = 'top';
    }
    if (style === 'box') {
        $('.notif_pos_top').fadeOut(300);
        $('.notif_pos_top_bottom').fadeOut(300, function () {
            setTimeout(function () {
                $('.notif_pos_all').fadeIn(300);
                $('.notif_container .notification').removeClass('active');
                $('.notif_container .top.right.notification').addClass('active');
            }, 300);
        });
        container = '';
        position = 'topRight';
    }

    
    if (position === 'bottom') {
        openAnimation = 'animated fadeInUp';
        closeAnimation = 'animated fadeOutDown';
    }
    else if (position === 'top') {
        openAnimation = 'animated fadeIn';
        closeAnimation = 'animated fadeOut';
    }
    else {
        openAnimation = 'animated bounceIn';
        closeAnimation = 'animated bounceOut';
    }

    if (container === '') {
        var type = typo !== null ? typo:"success";
        var n = noty({
            text: content,
            type: type,
            dismissQueue: true,
            layout: position,
            closeWith: ['click'],
            theme: 'made',
            maxVisible: 10,
            animation: {
                open: openAnimation,
                close: closeAnimation,
                easing: 'swing',
                speed: 100
            },
            timeout: timemili,
            buttons: confir ? [
                {
                    addClass: 'btn btn-primary', text: 'Ok', onClick: function ($noty) {
                        $noty.close();
                        noty({
                            dismissQueue: true, layout: 'topRight', theme: 'defaultTheme', text: 'You clicked "Ok" button', animation: {
                                open: 'animated bounceIn', close: 'animated bounceOut'
                            }, type: 'success', timeout: 3000
                        });
                        confir = false;
                    }
                },
                {
                    addClass: 'btn btn-danger', text: 'Cancel', onClick: function ($noty) {
                        $noty.close();
                        noty({
                            dismissQueue: true, layout: 'topRight', theme: 'defaultTheme', text: 'You clicked "Cancel" button', animation: {
                                open: 'animated bounceIn', close: 'animated bounceOut'
                            }, type: 'error', timeout: 3000
                        });
                        confir = false;
                    }
                }
            ] : '',
            callback: {
                onShow: function () {
                    leftNotfication = $('.sidebar').width();
                    if ($('body').hasClass('rtl')) {
                        if (position === 'top' || position === 'bottom') {
                            $('#noty_top_layout_container').css('margin-right', leftNotfication).css('left', 0);
                            $('#noty_bottom_layout_containe').css('margin-right', leftNotfication).css('left', 0);
                        }
                        if (position === 'topRight' || position === 'centerRight' || position === 'bottomRight') {
                            $('#noty_centerRight_layout_container').css('right', leftNotfication + 20);
                            $('#noty_topRight_layout_container').css('right', leftNotfication + 20);
                            $('#noty_bottomRight_layout_container').css('right', leftNotfication + 20);
                        }
                    }
                    else {
                        if (position === 'top' || position === 'bottom') {
                            $('#noty_top_layout_container').css('margin-left', leftNotfication).css('right', 0);
                            $('#noty_bottom_layout_container').css('margin-left', leftNotfication).css('right', 0);
                        }
                        if (position === 'topLeft' || position === 'centerLeft' || position === 'bottomLeft') {
                            $('#noty_centerLeft_layout_container').css('left', leftNotfication + 20);
                            $('#noty_topLeft_layout_container').css('left', leftNotfication + 20);
                            $('#noty_bottomLeft_layout_container').css('left', leftNotfication + 20);
                        }
                    }

                }
            }
        });

    }
    else {
         n = $(container).noty({
            text: content,
            dismissQueue: true,
            layout: position,
            closeWith: ['click'],
            theme: 'made',
            maxVisible: 10,
            buttons: confir ? [
                {
                    addClass: 'btn btn-primary', text: 'Ok', onClick: function ($noty) {
                        $noty.close();
                        noty({
                            dismissQueue: true, layout: 'topRight', theme: 'defaultTheme', text: 'You clicked "Ok" button', animation: {
                                open: 'animated bounceIn', close: 'animated bounceOut'
                            }, type: 'success', timeout: 3000
                        });
                    }
                },
                {
                    addClass: 'btn btn-danger', text: 'Cancel', onClick: function ($noty) {
                        $noty.close();
                        noty({
                            dismissQueue: true, layout: 'topRight', theme: 'defaultTheme', text: 'You clicked "Cancel" button', animation: {
                                open: 'animated bounceIn', close: 'animated bounceOut'
                            }, type: 'error', timeout: 3000
                        });
                    }
                }
            ] : '',
            animation: {
                open: openAnimation,
                close: closeAnimation
            },
            timeout: timemili,
            callback: {
                onShow: function () {
                    var sidebarWidth = $('.sidebar').width();
                    var topbarHeight = $('.topbar').height();
                    if (position === 'top' && style === 'topbar') {
                        $('.noty_inline_layout_container').css('top', 0);
                        if ($('body').hasClass('rtl')) {
                            $('.noty_inline_layout_container').css('right', 0);
                        }
                        else {
                            $('.noty_inline_layout_container').css('left', 0);
                        }

                    }

                }
            }
        });

    }
}


(function () {
    /**
     * Ajuste decimal de un número.
     *
     * @param {String}  tipo  El tipo de ajuste.
     * @param {Number}  valor El numero.
     * @param {Integer} exp   El exponente (el logaritmo 10 del ajuste base).
     * @returns {Number } El valor ajustado.
     */
    function decimalAdjust(type, value, exp) {
        // Si el exp no está definido o es cero...
        if (typeof exp === 'undefined' || +exp === 0) {
            return Math[type](value);
        }
        value = +value;
        exp = +exp;
        // Si el valor no es un número o el exp no es un entero...
        if (isNaN(value) || !(typeof exp === 'number' && exp % 1 === 0)) {
            return NaN;
        }
        // Shift
        value = value.toString().split('e');
        value = Math[type](+(value[0] + 'e' + (value[1] ? (+value[1] - exp) : -exp)));
        // Shift back
        value = value.toString().split('e');
        return +(value[0] + 'e' + (value[1] ? (+value[1] + exp) : exp));
    }

    // Decimal round
    if (!Math.round10) {
        Math.round10 = function (value, exp) {
            return decimalAdjust('round', value, exp);
        };
    }
    // Decimal floor
    if (!Math.floor10) {
        Math.floor10 = function (value, exp) {
            return decimalAdjust('floor', value, exp);
        };
    }
    // Decimal ceil
    if (!Math.ceil10) {
        Math.ceil10 = function (value, exp) {
            return decimalAdjust('ceil', value, exp);
        };
    }
})();

function isValidDate(dateString)
{
	var regEx = /^\d{2}[/]\d{2}[/]\d{4}$/;
	if (!dateString.match(regEx)) return false;  // Invalid format
	var fecha = dateString.split('/');
	var _fecha = fecha[2].toString() + '-' + (fecha[1].toString()) + '-' + fecha[0];
	var d = new Date(fecha[2], fecha[1] - 1, fecha[0]);	
	if (Number.isNaN(d.getTime())) return false; // Invalid date
	return d.toISOString().slice(0, 10) === _fecha;
}

function isValidDateAfterToday(dateString) {
	var regEx = /^\d{2}[/]\d{2}[/]\d{4}$/;
	if (!dateString.match(regEx)) return false;  // Invalid format
	var fecha = dateString.split('/');
	var _fecha = fecha[2].toString() + '-' + (fecha[1].toString()) + '-' + fecha[0];
	var d = new Date(fecha[2], fecha[1] - 1, fecha[0]);
	if (Number.isNaN(d.getTime())) return false; // Invalid date
	return d.toISOString().slice(0, 10) === _fecha && d > new Date();
}

function Mensaje(mensaje, status, time) {
    time = time || 3000;
    UIkit.notify({
        message: mensaje,
        timeout: time,
        pos: 'top-right',
        status: status
    });
};

function ShowPreloader()
{
    $('.modal-opacity, .modal-visible').fadeIn('fast');
}

function HidePreloader() {
    $('.modal-opacity, .modal-visible').fadeOut('fast');
}


try {
    $('input[type=radio], input[type=checkbox]').iCheck({
        checkboxClass: 'icheckbox_minimal-grey',
        radioClass: 'iradio_minimal-grey'
    });
} catch
{}


function isNullOrWhitespace(input) {

    if (typeof input === 'undefined' || input == null) return true;

    return input.replace(/\s/g, '').length < 1;
}

function scrollSmoothToBottom (id) {
    var div = document.getElementById(id);
    $('#' + id).animate({
        scrollTop: div.scrollHeight - div.clientHeight
    }, 500);
}

function scrollToBottom (id) {
    var div = document.getElementById(id);
    div.scrollTop = div.scrollHeight - div.clientHeight;
};

function toDmy(today)
{
    //const today = new Date();
    const yyyy = today.getFullYear();
    let mm = today.getMonth() + 1; // Months start at 0!
    let dd = today.getDate();

    if (dd < 10) dd = '0' + dd;
    if (mm < 10) mm = '0' + mm;

    const formattedToday = dd + '/' + mm + '/' + yyyy;
    return formattedToday;
}

function validateModel(field, validations) {
    if (validations == undefined) return '';
    var validation = validations.find(x => x.Key == field);
    if (validation == undefined) return '';
    return validation.Message;
}