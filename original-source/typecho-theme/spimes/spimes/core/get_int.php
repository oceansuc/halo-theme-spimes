<?php

function _getzts($archive){
   global $i;
   $i=123;
}


function _getex($archive){
    $archive->response->setStatus(200); 
    if(!exsql(0)){ //错误的时候输出
    $html = exsql(1);
    $html = $html.'，检测结束，配置错误';
    $info = true;
    }
    else{  //正确的时候输出
    $html = '检测结束，配置成功';   
    $info = false;
    }
    
    $archive->response->throwJson(array(
    "vhtml" => $html,
    "vinfo" => $info
    ));
    
}    

function _getkx($archive){
$archive->response->setStatus(200); 
$html = get_kuaixun();
$archive->response->throwJson(array(
   "vuser" => $html,
));    
}


function _getkan($archive){
$archive->response->setStatus(200); 
$cid=$_POST["id"];
Typecho_Widget::widget('Widget_Archive@indexxiu', 'pageSize=1&type=post', 'cid='.$cid)->to($ji);    
$vurl=$ji->fields->videourl;
$aaa =  array('name'=>$vurl,'cid'=>$cid);
$archive->response->throwJson(array(
   'name'=>$vurl,
   'cid'=>$cid
));    
}

function _getgus($archive){
$archive->response->setStatus(200); 
$siteUrl = Helper::options()->siteUrl;
$genum=$_POST["genum"];    
$username=getuname($genum);
       $usermail=getGravatar(getumail($genum));
       $useruid=$genum;
       $usergroup=yonghuzu($useruid);
       $userurl=$siteUrl.'author/'.$useruid;
       $userimg = nerPosts($useruid);
       $intro = reintro($useruid);
$archive->response->throwJson(array(
   'userimg'=>$userimg,
   'username'=>$username,
   'usermail'=>$usermail,
   'usergroup'=>$usergroup,
   'userurl'=>$userurl,
   'userintro'=>$intro
)); 
}


function _getkxs($archive){
$archive->response->setStatus(200); 
if (isset($_POST['dataloor'])) {
    if ($_POST['dataloor'] == 'time') {
      $html =  time_ajax($_POST['dataloor']);
    }
}
$archive->response->throwJson(array(
   "vhtml" => $html,
));   
}

function _getalltu($archive){
  $archive->response->setStatus(200); 
  $html=$_POST["dataloor"];
        $i=1;
  
        $db = Typecho_Db::get();
        $result = $db->fetchAll($db->select()->from('table.contents')->where('type = ?', 'post')->where('check <> ?', 1)->limit(100));
        if($result){
            foreach($result as $val){
           
            Typecho_Widget::widget('Widget_Archive@index'.$val['cid'], 'pageSize=1&type=post', 'cid='.$val['cid'])->to($ji);    
            if(!$ji->fields->img){
            
           $pattern = '/\<img.*?src\=\"(.*?)\"[^>]*>/i'; 
           $patternMD = '/\!\[.*?\]\((http(s)?:\/\/.*?(jpg|jpeg|png))/i';
           $patternMDfoot = '/\[.*?\]:\s*(http(s)?:\/\/.*?(jpg|jpeg|png))/i';

           //如果文章内有插图，则调用插图
           if (preg_match_all($pattern, $ji->content, $thumbUrl)) { 
               $post_img=$thumbUrl[1][0];
           }    
           //如果是内联式markdown格式的图片
           else if (preg_match_all($patternMD, $ji->content, $thumbUrl)) {
               $post_img=$thumbUrl[1][0];
           }
           //如果是脚注式markdown格式的图片
           else if (preg_match_all($patternMDfoot, $ji->content, $thumbUrl)) {
               $post_img=$thumbUrl[1][0];
           }

        if($post_img){ 
         // 将自定义字段写入到fields表中
        $db->query($db->insert('table.fields')->rows(array('cid' => $val['cid'],'name'=>'img','str_value'=> $post_img)));
        $db->query($db->update('table.contents')->rows(array('check' =>1))->where('cid = ?',$val['cid'])); 
        
        }
           
           $i++; 
                
            }  
        
        }}
  
  $archive->response->throwJson(array(
   "vhtml" => $i,
  ));    
}