// 报告导出功能模块
class ReportExporter {
    constructor() {
        // 存储当前报告数据
        this.currentReport = null;
    }
    
    // 设置当前要导出的报告数据
    setCurrentReport(reportData) {
        this.currentReport = reportData;
    }
    
    // 生成报告HTML
    generateReportHTML() {
        if (!this.currentReport) {
            console.error('没有可导出的报告数据');
            return null;
        }
        
        const report = this.currentReport;
        
        // 创建报告HTML结构
        let reportHTML = `
        <!DOCTYPE html>
        <html lang="zh-CN">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>重型牵引车停车场检查报告</title>
            <style>
                @media print {
                    body {
                        font-family: 'Microsoft YaHei', Arial, sans-serif;
                        line-height: 1.6;
                        color: #333;
                        padding: 20px;
                        max-width: 800px;
                        margin: 0 auto;
                    }
                    .report-header {
                        text-align: center;
                        margin-bottom: 30px;
                        padding-bottom: 20px;
                        border-bottom: 2px solid #333;
                    }
                    .report-title {
                        font-size: 24px;
                        font-weight: bold;
                        margin-bottom: 10px;
                    }
                    .report-info {
                        margin-bottom: 20px;
                    }
                    .report-info p {
                        margin: 5px 0;
                    }
                    .section {
                        margin-bottom: 25px;
                    }
                    .section-title {
                        font-size: 18px;
                        font-weight: bold;
                        margin-bottom: 10px;
                        background-color: #f5f5f5;
                        padding: 8px;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-bottom: 15px;
                    }
                    th, td {
                        border: 1px solid #ddd;
                        padding: 8px;
                        text-align: left;
                    }
                    th {
                        background-color: #f9f9f9;
                        font-weight: bold;
                    }
                    .remark {
                        background-color: #fff8e1;
                        padding: 10px;
                        border-left: 4px solid #ffc107;
                        margin-top: 5px;
                    }
                    .signature-area {
                        margin-top: 40px;
                        text-align: right;
                    }
                    .signature-box {
                        margin-top: 30px;
                    }
                }
                
                /* 非打印样式，用于预览 */
                @media screen {
                    body {
                        font-family: 'Microsoft YaHei', Arial, sans-serif;
                        line-height: 1.6;
                        color: #333;
                        padding: 20px;
                        max-width: 800px;
                        margin: 0 auto;
                        background-color: #f8f8f8;
                    }
                    .report-container {
                        background-color: white;
                        padding: 30px;
                        box-shadow: 0 0 10px rgba(0,0,0,0.1);
                    }
                    .report-header {
                        text-align: center;
                        margin-bottom: 30px;
                        padding-bottom: 20px;
                        border-bottom: 2px solid #333;
                    }
                    .report-title {
                        font-size: 24px;
                        font-weight: bold;
                        margin-bottom: 10px;
                    }
                    .report-info {
                        margin-bottom: 20px;
                    }
                    .report-info p {
                        margin: 5px 0;
                    }
                    .section {
                        margin-bottom: 25px;
                    }
                    .section-title {
                        font-size: 18px;
                        font-weight: bold;
                        margin-bottom: 10px;
                        background-color: #f5f5f5;
                        padding: 8px;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-bottom: 15px;
                    }
                    th, td {
                        border: 1px solid #ddd;
                        padding: 8px;
                        text-align: left;
                    }
                    th {
                        background-color: #f9f9f9;
                        font-weight: bold;
                    }
                    .remark {
                        background-color: #fff8e1;
                        padding: 10px;
                        border-left: 4px solid #ffc107;
                        margin-top: 5px;
                    }
                    .signature-area {
                        margin-top: 40px;
                        text-align: right;
                    }
                    .signature-box {
                        margin-top: 30px;
                    }
                    .print-btn {
                        background-color: #4CAF50;
                        color: white;
                        border: none;
                        padding: 10px 20px;
                        text-align: center;
                        text-decoration: none;
                        display: inline-block;
                        font-size: 16px;
                        margin: 20px 0;
                        cursor: pointer;
                    }
                }
            </style>
        </head>
        <body>
        <div class="report-container">
            <div class="report-header">
                <h1 class="report-title">重型牵引车停车场检查报告</h1>
            </div>
            
            <div class="report-info">
                <p><strong>报告编号:</strong> ${report.reportId || '-'}</p>
                <p><strong>检查人:</strong> ${report.submittedBy || '-'}</p>
                <p><strong>检查日期:</strong> ${report.submittedAt ? new Date(report.submittedAt).toLocaleString('zh-CN') : '-'}</p>
            </div>
        `;
        
        // 添加检查项目内容
        // 1. 司押人员休息室
        reportHTML += `
            <div class="section">
                <h2 class="section-title">一、司押人员休息室</h2>
                <table>
                    <tr>
                        <th>检查项目</th>
                        <th>检查结果</th>
                        <th>备注</th>
                    </tr>
        `;
        
        // 添加q1的检查项目
        for (let i = 1; i <= 5; i++) {
            const questionId = `q1_${i}`;
            const questionText = this.getQuestionText(questionId);
            const answer = this.getAnswerText(report[`${questionId}_answer`]);
            const remark = report[`${questionId}_remark`] || '';
            
            reportHTML += `
                <tr>
                    <td>${questionText}</td>
                    <td>${answer}</td>
                    <td>${remark || '-'}</td>
                </tr>
            `;
        }
        
        reportHTML += `</table></div>`;
        
        // 2. 停车场场地
        reportHTML += `
            <div class="section">
                <h2 class="section-title">二、停车场场地</h2>
                <table>
                    <tr>
                        <th>检查项目</th>
                        <th>检查结果</th>
                        <th>备注</th>
                    </tr>
        `;
        
        // 添加q2的检查项目
        for (let i = 1; i <= 7; i++) {
            const questionId = `q2_${i}`;
            const questionText = this.getQuestionText(questionId);
            const answer = this.getAnswerText(report[`${questionId}_answer`]);
            const remark = report[`${questionId}_remark`] || '';
            
            reportHTML += `
                <tr>
                    <td>${questionText}</td>
                    <td>${answer}</td>
                    <td>${remark || '-'}</td>
                </tr>
            `;
        }
        
        reportHTML += `</table></div>`;
        
        // 3. 停车场设施设备
        reportHTML += `
            <div class="section">
                <h2 class="section-title">三、停车场设施设备</h2>
                <table>
                    <tr>
                        <th>检查项目</th>
                        <th>检查结果</th>
                        <th>备注</th>
                    </tr>
        `;
        
        // 添加q3的检查项目
        for (let i = 1; i <= 20; i++) {
            const questionId = `q3_${i}`;
            const questionText = this.getQuestionText(questionId);
            const answer = this.getAnswerText(report[`${questionId}_answer`]);
            const remark = report[`${questionId}_remark`] || '';
            
            reportHTML += `
                <tr>
                    <td>${questionText}</td>
                    <td>${answer}</td>
                    <td>${remark || '-'}</td>
                </tr>
            `;
        }
        
        reportHTML += `</table></div>`;
        
        // 4. 消防设施
        reportHTML += `
            <div class="section">
                <h2 class="section-title">四、消防设施</h2>
                <table>
                    <tr>
                        <th>检查项目</th>
                        <th>检查结果</th>
                        <th>备注</th>
                    </tr>
        `;
        
        // 添加q4的检查项目
        for (let i = 1; i <= 16; i++) {
            const questionId = `q4_${i}`;
            const questionText = this.getQuestionText(questionId);
            const answer = this.getAnswerText(report[`${questionId}_answer`]);
            const remark = report[`${questionId}_remark`] || '';
            
            reportHTML += `
                <tr>
                    <td>${questionText}</td>
                    <td>${answer}</td>
                    <td>${remark || '-'}</td>
                </tr>
            `;
        }
        
        reportHTML += `</table></div>`;
        
        // 添加签字区域
        reportHTML += `
            <div class="signature-area">
                <div class="signature-box">
                    <p><strong>检查人签字:</strong> ____________________</p>
                    <p><strong>日期:</strong> ____________________</p>
                </div>
            </div>
        `;
        
        // 添加打印按钮（仅在屏幕上显示）
        reportHTML += `
            <div style="text-align: center;">
                <button class="print-btn" onclick="window.print()">打印报告</button>
            </div>
        `;
        
        reportHTML += `
        </div>
        </body>
        </html>
        `;
        
        return reportHTML;
    }
    
    // 获取问题文本
    getQuestionText(questionId) {
        const questionMap = {
            // 司押人员休息室
            'q1_1': '休息室是否清洁整洁',
            'q1_2': '是否提供饮用水',
            'q1_3': '是否有空调设施',
            'q1_4': '是否有休息床位',
            'q1_5': '是否有卫生间设施',
            
            // 停车场场地
            'q2_1': '场地是否平整',
            'q2_2': '场地是否清洁无杂物',
            'q2_3': '排水系统是否通畅',
            'q2_4': '是否有明显的分区标识',
            'q2_5': '车辆停放是否有序',
            'q2_6': '是否有限速标识',
            'q2_7': '是否有足够的照明设施',
            
            // 停车场设施设备
            'q3_1': '是否有车辆进出登记系统',
            'q3_2': '电子地磅是否正常工作',
            'q3_3': '监控系统是否覆盖全场',
            'q3_4': '充电桩是否正常工作',
            'q3_5': '加油站/油库是否符合安全标准',
            'q3_6': '是否有车辆维修设施',
            'q3_7': '是否有轮胎更换设备',
            'q3_8': '是否有车辆清洗设备',
            'q3_9': '是否有备用电源',
            'q3_10': '是否有应急照明设备',
            'q3_11': '是否有车辆引导标识',
            'q3_12': '是否有安全警示标识',
            'q3_13': '是否有急救箱',
            'q3_14': '是否有工具箱',
            'q3_15': '是否有消防沙箱',
            'q3_16': '是否有车辆限速装置',
            'q3_17': '是否有车辆称重记录系统',
            'q3_18': '是否有车辆清洗记录系统',
            'q3_19': '是否有车辆维修记录系统',
            'q3_20': '是否有车辆进出时间记录系统',
            
            // 消防设施
            'q4_1': '消防栓是否正常工作',
            'q4_2': '灭火器是否在有效期内',
            'q4_3': '灭火器压力是否正常',
            'q4_4': '消防水带是否完好无损',
            'q4_5': '消防通道是否畅通',
            'q4_6': '消防门是否正常开启',
            'q4_7': '消防应急灯是否正常工作',
            'q4_8': '烟雾报警器是否正常工作',
            'q4_9': '消防控制室是否有人值守',
            'q4_10': '消防电话是否畅通',
            'q4_11': '消防广播系统是否正常',
            'q4_12': '防火卷帘是否正常工作',
            'q4_13': '消防水泵是否正常工作',
            'q4_14': '消防水箱是否有水',
            'q4_15': '消防演练是否定期进行',
            'q4_16': '消防档案是否齐全'
        };
        
        return questionMap[questionId] || `未知问题 (${questionId})`;
    }
    
    // 获取答案文本
    getAnswerText(answerCode) {
        const answerMap = {
            'yes': '是',
            'no': '否',
            'n/a': '不适用'
        };
        
        return answerMap[answerCode] || answerCode || '-';
    }
    
    // 导出为PDF（使用浏览器打印功能模拟）
    exportToPDF() {
        const reportHTML = this.generateReportHTML();
        if (!reportHTML) return;
        
        // 创建一个新窗口
        const printWindow = window.open('', '_blank');
        printWindow.document.write(reportHTML);
        printWindow.document.close();
        
        // 打印窗口内容（用户可以选择保存为PDF）
        printWindow.onload = function() {
            printWindow.print();
        };
        
        return true;
    }
    
    // 导出为图片
    exportToImage() {
        const reportHTML = this.generateReportHTML();
        if (!reportHTML) return;
        
        // 创建一个临时iframe来渲染报告
        const iframe = document.createElement('iframe');
        iframe.style.position = 'fixed';
        iframe.style.left = '-9999px';
        iframe.style.top = '-9999px';
        iframe.style.width = '800px';
        iframe.style.height = '1000px';
        document.body.appendChild(iframe);
        
        iframe.onload = function() {
            // 使用html2canvas库（需要在页面中引入）
            if (typeof html2canvas !== 'undefined') {
                html2canvas(iframe.contentDocument.body).then(canvas => {
                    // 创建下载链接
                    const link = document.createElement('a');
                    link.download = `停车场检查报告_${new Date().toISOString().slice(0, 10)}.png`;
                    link.href = canvas.toDataURL('image/png');
                    link.click();
                    
                    // 移除iframe
                    document.body.removeChild(iframe);
                });
            } else {
                // 如果没有html2canvas，使用简化的方法
                alert('请先引入html2canvas库以支持图片导出功能。');
                document.body.removeChild(iframe);
            }
        };
        
        // 将报告HTML写入iframe
        iframe.contentDocument.open();
        iframe.contentDocument.write(reportHTML);
        iframe.contentDocument.close();
        
        return true;
    }
}

// 创建全局实例
const reportExporter = new ReportExporter();

// 导出函数供外部调用
function exportReportAsPDF(reportData) {
    reportExporter.setCurrentReport(reportData);
    return reportExporter.exportToPDF();
}

function exportReportAsImage(reportData) {
    reportExporter.setCurrentReport(reportData);
    return reportExporter.exportToImage();
}