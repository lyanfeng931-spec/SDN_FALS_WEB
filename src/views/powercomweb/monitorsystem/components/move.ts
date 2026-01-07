import $ from 'jquery'
function Move(){
    let isResizing = false;
    $(function () {
        let container = $('#wk_container.wk_bottom');
        // 根据当前窗口大小设定 container 的高度
        container.css({'opacity': 1});
        let left = $('#wk_left');
        let right = $('#wk_right');
        let resizor = $('#wk_resizor');
        resizor.on('mousedown', function () {
            if(document.getElementsByClassName('wk_iframeDiv') != undefined){
                let iframeDiv = document.getElementsByClassName('wk_iframeDiv');
                let iframe= iframeDiv[0] as HTMLElement
                iframe.style.display = 'block';
            }
            isResizing = true;
        });
        $(document).on('mousemove', function (e) {
            if (!isResizing) return true;
            var offsetRight = container.width() - (e.clientX - container.offset().left);
            // 判断左右拖动范围
            if (offsetRight < 0 || offsetRight >= container.width()) {
                isResizing = false;
                return true;
            }
            if(offsetRight > 1399){
               left.css('right', offsetRight);
               resizor.css('right', offsetRight-12);
               right.css('width', offsetRight-12);
            }
            
        }).on('mouseup', function () {
            if(document.getElementsByClassName('wk_iframeDiv') != undefined && document.getElementsByClassName('wk_iframeDiv').length !=0){
                let iframeDiv = document.getElementsByClassName('wk_iframeDiv');
                let iframe= iframeDiv[0] as HTMLElement
                iframe.style.display = 'none';
            }
            isResizing = false;
        });

        $(window).resize( function (){
            left.css('right', "82%");
            resizor.css('right', "81.5%");
            right.css('width', "81.5%");
            container.css({ 'opacity': 1});
        });

    });
 
}
export {Move};