// 表单交互和功能处理

// DOM加载完成后执行
 document.addEventListener('DOMContentLoaded', function() {
    // 检测是否为移动设备
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    // 移动端优化：添加触摸反馈
    if (isMobile) {
        // 为所有可点击元素添加触摸反馈
        const clickableElements = document.querySelectorAll('.btn, .checkbox-item, button');
        clickableElements.forEach(el => {
            el.addEventListener('touchstart', function() {
                this.style.transform = 'scale(0.95)';
                this.style.transition = 'transform 0.1s';
            });
            
            el.addEventListener('touchend', function() {
                this.style.transform = 'scale(1)';
            });
            
            // 防止触摸延迟
            el.style.touchAction = 'manipulation';
        });
        
        // 优化输入框在移动设备上的行为
        const inputElements = document.querySelectorAll('input, textarea');
        inputElements.forEach(el => {
            el.addEventListener('focus', function() {
                // 延迟滚动，确保键盘弹出后元素可见
                setTimeout(() => {
                    this.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 300);
            });
        });
    }
    // 初始化日期输入框为当前日期
    const dateInput = document.getElementById('inspectionDate');
    if (dateInput) {
        const today = new Date();
        const formattedDate = today.getFullYear() + '-' + 
                             String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                             String(today.getDate()).padStart(2, '0');
        dateInput.value = formattedDate;
        
        // 添加日期输入的交互增强
        dateInput.addEventListener('change', function() {
            const selectedDate = new Date(this.value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            // 检查是否选择了未来日期
            if (selectedDate > today) {
                alert('提示：不能选择未来日期作为检查日期。');
                this.value = formattedDate;
            }
        });
    }
    
    // 增强签字输入功能
    const signatureInput = document.getElementById('inspectorSignature');
    if (signatureInput) {
        // 添加输入验证
        signatureInput.addEventListener('input', function() {
            // 只允许中文、英文和空格
            this.value = this.value.replace(/[^\u4e00-\u9fa5a-zA-Z\s]/g, '');
            
            // 显示实时输入反馈
            if (this.value.trim().length >= 2) {
                this.style.borderColor = '#28a745';
            } else {
                this.style.borderColor = '#dc3545';
            }
        });
        
        // 添加焦点样式
        signatureInput.addEventListener('focus', function() {
            this.style.boxShadow = '0 0 0 3px rgba(0, 123, 255, 0.25)';
        });
        
        signatureInput.addEventListener('blur', function() {
            this.style.boxShadow = '';
        });
        
        // 尝试从localStorage中恢复上次的签字人姓名
        const savedSignature = localStorage.getItem('lastInspectorSignature');
        if (savedSignature) {
            // 提示用户是否使用上次的签字
            if (confirm(`是否使用上次的检查人：${savedSignature}？`)) {
                signatureInput.value = savedSignature;
            }
        }
    }
    
    // 表单验证功能
    const inspectionForm = document.getElementById('inspectionForm');
    if (inspectionForm) {
        inspectionForm.addEventListener('submit', function(e) {
            try {
                e.preventDefault();
                
                // 简单验证每个检查项目是否有选择
                let isValid = true;
                const sections = document.querySelectorAll('.inspection-section');
                
                sections.forEach(section => {
                    const questionGroups = section.querySelectorAll('.question-group');
                    questionGroups.forEach(group => {
                        const radios = group.querySelectorAll('input[type="radio"]');
                        let isAnswered = Array.from(radios).some(radio => radio.checked);
                        
                        if (!isAnswered) {
                            isValid = false;
                            // 高亮显示未回答的问题
                            const questionText = group.querySelector('.question-text');
                            if (questionText) {
                                questionText.style.backgroundColor = '#fff3cd';
                                setTimeout(() => {
                                    questionText.style.backgroundColor = '';
                                }, 3000);
                            }
                        }
                    });
                });
                
                // 验证签字和日期
                const inspectorSignature = document.getElementById('inspectorSignature');
                const inspectionDate = document.getElementById('inspectionDate');
                
                if (!inspectorSignature || !inspectorSignature.value.trim() || inspectorSignature.value.length < 2) {
                    isValid = false;
                    alert('请填写有效的检查人签字（至少2个字符）');
                    inspectorSignature?.focus();
                    return;
                }
                
                if (!inspectionDate || !inspectionDate.value) {
                    isValid = false;
                    alert('请选择检查日期');
                    inspectionDate?.focus();
                    return;
                }
                
                if (isValid) {
                    // 保存签字人信息到localStorage
                    const signature = inspectorSignature.value.trim();
                    const date = inspectionDate.value;
                    localStorage.setItem('lastInspectorSignature', signature);
                    
                    // 生成检查报告摘要
                    const noAnswers = document.querySelectorAll('input[type="radio"][value="no"]:checked').length;
                    const yesAnswers = document.querySelectorAll('input[type="radio"][value="yes"]:checked').length;
                    const naAnswers = document.querySelectorAll('input[type="radio"][value="n/a"]:checked').length;
                    const totalQuestions = noAnswers + yesAnswers + naAnswers;
                    const totalItems = document.querySelectorAll('.question-group').length;
                    
                    // 收集有问题的项目
                    const issues = [];
                    document.querySelectorAll('input[type="radio"][value="no"]:checked').forEach(radio => {
                        const group = radio.closest('.question-group');
                        const questionText = group.querySelector('.question-text').textContent.trim();
                        const remarkInput = document.querySelector(`input[name="${radio.name}_remark"]`);
                        const remark = remarkInput ? remarkInput.value.trim() : '';
                        issues.push({
                            question: questionText,
                            remark: remark
                        });
                    });
                    
                    // 创建报告摘要对象
                    const reportSummary = {
                        inspector: signature,
                        date: date,
                        total: totalQuestions,
                        totalItems: totalItems,
                        yes: yesAnswers,
                        no: noAnswers,
                        na: naAnswers,
                        issues: issues
                    };
                    
                    // 存储报告数据到localStorage
                    localStorage.setItem('lastInspectionReport', JSON.stringify(reportSummary));
                    
                    // 显示提交成功信息和报告摘要
                    let summaryMessage = `检查表提交成功！\n\n检查摘要：\n`;
                    summaryMessage += `总检查项：${totalQuestions}/${totalItems}\n`;
                    summaryMessage += `合格项：${yesAnswers}\n`;
                    summaryMessage += `不合格项：${noAnswers}\n`;
                    summaryMessage += `不适用项：${naAnswers}\n\n`;
                    
                    if (issues.length > 0) {
                        summaryMessage += `不合格项目：\n`;
                        issues.forEach((issue, index) => {
                            summaryMessage += `${index + 1}. ${issue.question}\n`;
                            if (issue.remark) {
                                summaryMessage += `   备注：${issue.remark}\n`;
                            }
                        });
                    } else {
                        summaryMessage += `恭喜！所有检查项目均合格。`;
                    }
                    
                    alert(summaryMessage);
                    
                    // 记录提交信息到控制台
                    console.log('检查报告已生成并提交');
                    console.log('检查人:', signature);
                    console.log('检查日期:', date);
                    console.log('不合格项数量:', noAnswers);
                    
                    // 重置表单
                    // inspectionForm.reset();
                } else {
                    alert('请完成所有检查项目的选择');
                }
            } catch (error) {
                console.error('提交表单失败:', error);
                alert('提交表单时发生错误，请重试');
            }
        });
    }
    
    // 重置按钮功能
    const resetButton = document.getElementById('resetForm');
    if (resetButton) {
        resetButton.addEventListener('click', function() {
            try {
                if (confirm('确定要重置所有检查项目吗？')) {
                    const form = document.getElementById('inspectionForm');
                    if (form) {
                        form.reset();
                    }
                    
                    // 重新设置当前日期
                    const today = new Date();
                    const formattedDate = today.getFullYear() + '-' + 
                                         String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                                         String(today.getDate()).padStart(2, '0');
                    const dateInput = document.getElementById('inspectionDate');
                    if (dateInput) {
                        dateInput.value = formattedDate;
                    }
                    
                    // 清除签字输入样式
                    const signatureInput = document.getElementById('inspectorSignature');
                    if (signatureInput) {
                        signatureInput.style.borderColor = '';
                    }
                    
                    // 清除备注输入框样式
                    document.querySelectorAll('.remark-input').forEach(input => {
                        input.style.backgroundColor = '';
                        input.style.borderColor = '';
                    });
                    
                    // 重置所有单选按钮的标签样式
                    document.querySelectorAll('.checkbox-group label').forEach(label => {
                        label.style.fontWeight = '';
                        label.style.color = '';
                    });
                    
                    // 清除localStorage中的数据
                    document.querySelectorAll('.inspection-section').forEach(section => {
                        const sectionId = section.id;
                        localStorage.removeItem(`section_${sectionId}_collapsed`);
                        // 展开所有部分
                        const table = section.querySelector('.inspection-table');
                        const header = section.querySelector('.section-header');
                        const icon = header.querySelector('span');
                        if (table) table.style.display = 'table';
                        if (header) header.style.backgroundColor = '#e6f2ff';
                        if (icon) icon.textContent = '▼';
                    });
                    
                    // 清除其他localStorage数据
                    localStorage.removeItem('lastInspectorSignature');
                    localStorage.removeItem('lastInspectionReport');
                    
                    // 更新进度
                    updateProgress();
                    
                    // 滚动到页面顶部
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            } catch (error) {
                console.error('重置表单失败:', error);
                alert('重置表单时发生错误，请重试');
            }
        });
    }
    
    // 添加单选按钮组的交互效果
    const radioGroups = document.querySelectorAll('.checkbox-group');
    radioGroups.forEach(group => {
        const radios = group.querySelectorAll('input[type="radio"]');
        radios.forEach(radio => {
            radio.addEventListener('change', function() {
                // 清除同组其他选项的样式
                radios.forEach(r => {
                    const label = r.parentElement;
                    label.style.fontWeight = '';
                    label.style.color = '';
                });
                
                // 高亮当前选中的选项
                const label = this.parentElement;
                label.style.fontWeight = 'bold';
                
                // 根据选择设置不同的颜色
                if (this.value === 'yes') {
                    label.style.color = '#28a745';
                } else if (this.value === 'no') {
                    label.style.color = '#dc3545';
                } else if (this.value === 'n/a') {
                    label.style.color = '#6c757d';
                }
            });
        });
    });
    
    // 添加备注输入框的交互效果
    const remarkInputs = document.querySelectorAll('.remark-input');
    remarkInputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.style.borderColor = '#0066cc';
            this.style.boxShadow = '0 0 0 2px rgba(0, 102, 204, 0.25)';
            
            // 当备注框获得焦点时，自动选中对应的检查项（如果尚未选中）
            const questionId = this.name.replace('_remark', '');
            const noRadio = document.getElementById(questionId + '_no');
            if (!document.querySelector(`input[name="${questionId}"]:checked`)) {
                noRadio.checked = true;
                // 触发change事件以更新样式
                noRadio.dispatchEvent(new Event('change'));
            }
        });
        
        input.addEventListener('blur', function() {
            this.style.borderColor = '';
            this.style.boxShadow = '';
        });
        
        // 添加输入时的实时反馈
        input.addEventListener('input', function() {
            if (this.value.trim()) {
                this.style.backgroundColor = '#fff9e6';
            } else {
                this.style.backgroundColor = '';
            }
        });
    });
    
    // 增强单选按钮组的交互功能
    const allRadios = document.querySelectorAll('input[type="radio"]');
    allRadios.forEach(radio => {
        // 优化change事件处理，确保视觉反馈更加明显
        radio.addEventListener('change', function() {
            const name = this.name;
            const questionId = name;
            const remarkInput = document.querySelector(`input[name="${questionId}_remark"]`);
            
            // 当选择"是"时，如果有备注内容，提供提示
            if (this.value === 'yes' && remarkInput && remarkInput.value.trim()) {
                alert('提示：您选择了"是"但添加了备注，请确认是否需要修改检查结果。');
            }
        });
    });
    
    // 实现部分折叠功能，方便在移动端查看
    const sectionHeaders = document.querySelectorAll('.section-header');
    sectionHeaders.forEach(header => {
        // 添加折叠图标
        const icon = document.createElement('span');
        icon.textContent = '▼';
        icon.style.float = 'right';
        icon.style.fontSize = '12px';
        header.appendChild(icon);
        
        header.addEventListener('click', function() {
            const section = this.closest('.inspection-section');
            const table = section.querySelector('.inspection-table');
            
            if (table.style.display === 'none') {
                table.style.display = 'table';
                this.style.backgroundColor = '#e6f2ff';
                icon.textContent = '▼';
            } else {
                table.style.display = 'none';
                this.style.backgroundColor = '#d4e6ff';
                icon.textContent = '▶';
            }
            
            // 存储折叠状态到localStorage，方便下次访问时恢复
            const sectionId = section.id;
            localStorage.setItem(`section_${sectionId}_collapsed`, table.style.display === 'none');
        });
        
        // 初始化时从localStorage恢复折叠状态
        const section = header.closest('.inspection-section');
        const sectionId = section.id;
        const table = section.querySelector('.inspection-table');
        const isCollapsed = localStorage.getItem(`section_${sectionId}_collapsed`) === 'true';
        
        if (isCollapsed) {
            table.style.display = 'none';
            header.style.backgroundColor = '#d4e6ff';
            icon.textContent = '▶';
        }
    });
    
    // 初始化检查进度指示器
    function initProgressIndicator() {
        try {
            const progressIndicator = document.createElement('div');
            progressIndicator.id = 'progressIndicator';
            progressIndicator.style.position = 'fixed';
            progressIndicator.style.bottom = '20px';
            progressIndicator.style.right = '20px';
            progressIndicator.style.backgroundColor = 'rgba(0, 102, 204, 0.9)';
            progressIndicator.style.color = 'white';
            progressIndicator.style.padding = '10px 15px';
            progressIndicator.style.borderRadius = '5px';
            progressIndicator.style.fontWeight = 'bold';
            progressIndicator.style.zIndex = '1000';
            document.body.appendChild(progressIndicator);
            updateProgress();
        } catch (error) {
            console.error('初始化进度指示器失败:', error);
        }
    }
    
    // 更新检查进度
    function updateProgress() {
        try {
            const totalQuestions = document.querySelectorAll('input[type="radio"]').length / 3; // 每个问题有3个选项
            const answeredQuestions = document.querySelectorAll('input[type="radio"]:checked').length;
            const progressPercentage = totalQuestions > 0 ? Math.round((answeredQuestions / totalQuestions) * 100) : 0;
            
            const progressIndicator = document.getElementById('progressIndicator');
            if (progressIndicator) {
                progressIndicator.textContent = `完成进度: ${progressPercentage}%`;
                
                // 根据进度改变颜色
                if (progressPercentage < 30) {
                    progressIndicator.style.backgroundColor = 'rgba(220, 53, 69, 0.9)';
                } else if (progressPercentage < 70) {
                    progressIndicator.style.backgroundColor = 'rgba(255, 193, 7, 0.9)';
                } else {
                    progressIndicator.style.backgroundColor = 'rgba(40, 167, 69, 0.9)';
                }
            }
        } catch (error) {
            console.error('更新进度失败:', error);
        }
    }
    
    // 监听所有单选按钮的change事件以更新进度
    allRadios.forEach(radio => {
        radio.addEventListener('change', updateProgress);
    });
    
    // 初始化进度指示器和进度
    initProgressIndicator();
    updateProgress();
});